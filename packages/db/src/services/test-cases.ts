import {
  CURRENT_SCHEMA_VERSION,
  type Locator,
  parseTestCase,
  type TestCase,
  TestCaseSchema,
} from '@kiemi/schema';
import { and, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { DbError, newId, Repo, type RepoContext, validation } from '../repo';
import { folders, testCases, testVersions } from '../tables';
import { ProductService } from './products';

export const NewTestCaseSchema = z.object({
  projectId: z.string().min(1),
  /** Tests at a product's root; inside a folder the folder's product wins [O-01]. */
  productId: z.string().min(1).nullish(),
  folderId: z.string().min(1).nullish(),
  name: z.string().trim().min(1).max(300),
});

export type TestCaseRow = typeof testCases.$inferSelect;
/** List item without the (possibly large) content. */
export type TestCaseSummary = Omit<TestCaseRow, 'content'> & { stepCount: number };

/** True if any `call` step (at any nesting depth) of `value` runs the shared step `sharedId`. */
function callsShared(value: unknown, sharedId: string): boolean {
  if (Array.isArray(value)) return value.some((v) => callsShared(v, sharedId));
  if (typeof value !== 'object' || value === null) return false;
  const o = value as Record<string, unknown>;
  const params = o.params as Record<string, unknown> | undefined;
  if (o.action === 'call' && params?.shared === sharedId) return true;
  return Object.values(o).some((v) => callsShared(v, sharedId));
}

/** Versions kept per test [T-05]. */
const MAX_VERSIONS = 30;

export class TestCaseService {
  readonly repo: Repo<typeof testCases>;
  readonly versions: Repo<typeof testVersions>;
  readonly #ctx: RepoContext;
  constructor(ctx: RepoContext) {
    this.#ctx = ctx;
    this.repo = new Repo(ctx, testCases, 'test case');
    this.versions = new Repo(ctx, testVersions, 'test version');
  }

  list(projectId: string, folderId?: string | null): TestCaseSummary[] {
    const filter =
      folderId === undefined
        ? eq(testCases.projectId, projectId)
        : and(
            eq(testCases.projectId, projectId),
            folderId === null ? isNull(testCases.folderId) : eq(testCases.folderId, folderId),
          );
    return this.repo
      .list(filter, testCases.name)
      .map(({ content, ...rest }) => ({ ...rest, stepCount: content.steps.length }));
  }

  /** Tests of the whole workspace that call a shared step — what an edit would affect [O-07]. */
  usersOfSharedStep(sharedId: string): { id: string; name: string; projectId: string }[] {
    return this.repo
      .list(undefined, testCases.name)
      .filter((r) => callsShared([r.content.steps, r.content.cleanup], sharedId))
      .map((r) => ({ id: r.id, name: r.name, projectId: r.projectId }));
  }

  /**
   * Tests of the project that hold the same element — same name and same
   * locator strategies — i.e. what editing it "everywhere" would touch [FX-08].
   */
  usersOfElement(
    projectId: string,
    name: string,
    strategies: unknown,
  ): { id: string; name: string; refs: string[] }[] {
    const key = JSON.stringify(strategies);
    const out: { id: string; name: string; refs: string[] }[] = [];
    for (const r of this.repo.list(eq(testCases.projectId, projectId), testCases.name)) {
      const refs = Object.entries(r.content.elements)
        .filter(([, el]) => el.name === name && JSON.stringify(el.strategies) === key)
        .map(([ref]) => ref);
      if (refs.length) out.push({ id: r.id, name: r.name, refs });
    }
    return out;
  }

  /**
   * Gives the element a new locator in every test that holds it (see
   * `usersOfElement`), except `exceptId` (saved by the caller) [FX-08].
   * Returns the tests changed.
   */
  replaceElement(
    projectId: string,
    name: string,
    strategies: unknown,
    locator: Locator,
    exceptId?: string,
  ): string[] {
    const changed: string[] = [];
    for (const u of this.usersOfElement(projectId, name, strategies)) {
      if (u.id === exceptId) continue;
      const row = this.get(u.id);
      const elements = { ...row.content.elements };
      for (const ref of u.refs) elements[ref] = { ...locator, name };
      this.save(u.id, { ...row.content, elements });
      changed.push(u.id);
    }
    return changed;
  }

  get(id: string): TestCaseRow {
    return this.repo.get(id);
  }

  /**
   * Content to run/record: `product` defaults to the key of the product the
   * test lives in, so `{{app}}` is that product's URL [O-01, O-02].
   */
  forRun(id: string): TestCase {
    const row = this.repo.get(id);
    if (row.content.product || !row.productId) return row.content;
    const product = new ProductService(this.#ctx).repo.find(row.productId);
    return product ? { ...row.content, product: product.key } : row.content;
  }

  /** New empty test with a ready-to-use `.kiemi.json` document. */
  create(input: z.input<typeof NewTestCaseSchema>): TestCaseRow {
    const p = NewTestCaseSchema.safeParse(input);
    if (!p.success) throw validation('test case', p.error.issues);
    const id = newId();
    const content = TestCaseSchema.parse({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      id,
      name: p.data.name,
      steps: [],
    });
    return this.repo.create({
      id,
      projectId: p.data.projectId,
      productId: this.#productFor(p.data.projectId, p.data.folderId ?? null, p.data.productId),
      folderId: p.data.folderId ?? null,
      ...this.#columns(content),
    });
  }

  /** Folder's product, else the given one, else the project's first. */
  #productFor(projectId: string, folderId: string | null, productId?: string | null): string {
    if (folderId) {
      const f = new Repo(this.#ctx, folders, 'folder').get(folderId);
      if (f.productId) return f.productId;
    }
    return new ProductService(this.#ctx).resolve(projectId, productId);
  }

  /**
   * Saves a new version of the test document. Older documents are migrated;
   * the name/tags/description columns follow the document.
   */
  save(
    id: string,
    document: unknown,
    expectedVersion?: number,
    /** The editor autosaves: it keeps one version per editing session [T-05]. */
    { keepVersion = true }: { keepVersion?: boolean } = {},
  ): TestCaseRow {
    let content: TestCase;
    try {
      content = parseTestCase(document).testCase;
    } catch (err) {
      if (err instanceof z.ZodError) throw validation('test case', err.issues);
      throw new DbError('VALIDATION', err instanceof Error ? err.message : String(err), {
        entity: 'test case',
      });
    }
    if (content.id !== id) content = { ...content, id };
    const before = this.repo.get(id);
    const saved = this.repo.update(id, this.#columns(content), expectedVersion);
    if (keepVersion) this.#remember(before, content);
    return saved;
  }

  /** Keeps the content that was just replaced, up to {@link MAX_VERSIONS} per test [T-05]. */
  #remember(before: TestCaseRow, next: TestCase): void {
    if (JSON.stringify(before.content) === JSON.stringify(next)) return;
    this.versions.create({
      testCaseId: before.id,
      savedVersion: before.version,
      name: before.name,
      content: before.content,
    });
    const all = this.versions.list(eq(testVersions.testCaseId, before.id), testVersions.createdAt);
    for (const old of all.slice(0, Math.max(0, all.length - MAX_VERSIONS)))
      this.versions.remove(old.id);
  }

  /** Earlier versions of a test, newest first (without the content) [T-05]. */
  history(
    id: string,
  ): { id: string; savedVersion: number; name: string; savedAt: Date; steps: number }[] {
    return this.versions
      .list(eq(testVersions.testCaseId, id), testVersions.createdAt)
      .reverse()
      .map((v) => ({
        id: v.id,
        savedVersion: v.savedVersion,
        name: v.name,
        savedAt: v.createdAt,
        steps: v.content.steps.length,
      }));
  }

  /** The content of one earlier version [T-05]. */
  versionContent(versionId: string): TestCase {
    return this.versions.get(versionId).content;
  }

  /** Puts an earlier version back as the current one (the current one is kept in the history) [T-05]. */
  restore(id: string, versionId: string): TestCaseRow {
    const v = this.versions.get(versionId);
    if (v.testCaseId !== id)
      throw new DbError('NOT_FOUND', 'That version belongs to another test', { id: versionId });
    return this.save(id, v.content);
  }

  rename(id: string, name: string, expectedVersion?: number): TestCaseRow {
    const row = this.get(id);
    return this.save(id, { ...row.content, name }, expectedVersion);
  }

  /** To a folder (takes its product) or to the root of a product (default: same product). */
  move(id: string, folderId: string | null, productId?: string | null): TestCaseRow {
    const cur = this.get(id);
    const product =
      folderId || productId
        ? this.#productFor(cur.projectId, folderId, productId)
        : (cur.productId ?? this.#productFor(cur.projectId, null));
    return this.repo.update(id, { folderId, productId: product });
  }

  duplicate(id: string, name?: string): TestCaseRow {
    const src = this.get(id);
    const newIdValue = newId();
    const content: TestCase = {
      ...structuredClone(src.content),
      id: newIdValue,
      name: name ?? `${src.name} (bản sao)`,
    };
    return this.repo.create({
      id: newIdValue,
      projectId: src.projectId,
      productId: src.productId,
      folderId: src.folderId,
      ...this.#columns(content),
    });
  }

  /** Inserts an already-validated document (import) with a fresh id. */
  insertDocument(
    projectId: string,
    folderId: string | null,
    content: TestCase,
    productId?: string | null,
  ): TestCaseRow {
    const id = newId();
    return this.#ctx.db.transaction(() =>
      this.repo.create({
        id,
        projectId,
        productId: this.#productFor(projectId, folderId, productId),
        folderId,
        ...this.#columns({ ...content, id }),
      }),
    );
  }

  remove(id: string): void {
    this.repo.remove(id);
  }

  #columns(content: TestCase) {
    return {
      name: content.name,
      description: content.description ?? null,
      tags: content.tags,
      content,
      schemaVersion: content.schemaVersion,
    };
  }
}
