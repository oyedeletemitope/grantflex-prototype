import { parseProgress } from "../progress";
import type { Progress, Selection } from "../progress";
export type RpcClient = {
  rpc: (
    name: string,
    args?: Record<string, unknown>,
  ) => PromiseLike<{
    data: unknown;
    error: { message: string; code?: string } | null;
  }>;
};
export interface CloudProgressRepository {
  load(): Promise<Progress>;
  save(progress: Progress): Promise<Progress>;
  submit(
    progress: Progress,
    questionId: string,
    selection: Selection,
  ): Promise<Progress>;
  complete(progress: Progress): Promise<Progress>;
}
export function learningState(progress: Progress) {
  // Never send local XP/completion claims as authoritative account data.
  return {
    started: progress.started,
    session: progress.session,
    readiness: progress.readiness,
    note: progress.note,
  };
}
export class SupabaseProgressRepository implements CloudProgressRepository {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private client: RpcClient) {}
  private call(
    name: string,
    args?: Record<string, unknown>,
  ): Promise<Progress> {
    const run = this.queue.then(async () => {
      const { data, error } = await this.client.rpc(name, args);
      if (error)
        throw new Error(
          error.code === "PGRST202" || error.code === "42P01"
            ? "Cloud setup is not finished. Run the GrantFlex SQL migration in Supabase, then retry."
            : "Cloud progress could not be saved or loaded. Check your connection and retry.",
        );
      if (
        !data ||
        typeof data !== "object" ||
        (data as { version?: unknown }).version !== 1
      )
        throw new Error(
          "Unexpected cloud response. Your changes have not been confirmed.",
        );
      return parseProgress(JSON.stringify(data));
    });
    this.queue = run.catch(() => {});
    return run;
  }
  load() {
    return this.call("grantflex_load");
  }
  save(progress: Progress) {
    return this.call("grantflex_save", { p_state: learningState(progress) });
  }
  submit(progress: Progress, questionId: string, selection: Selection) {
    return this.call("grantflex_submit", {
      p_state: learningState(progress),
      p_question_id: questionId,
      p_selection: selection,
    });
  }
  complete(progress: Progress) {
    return this.call("grantflex_complete", {
      p_state: learningState(progress),
    });
  }
}
