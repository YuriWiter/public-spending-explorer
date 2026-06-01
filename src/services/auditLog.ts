// PoC logs to console. Production would POST to /api/audit-log and persist in a DB.

type LogEntry = {
  userQuestion: string;
  generatedPrompt: string;
  engineResponse: string;
  queryType: string;
  processingTimeMs: number;
  recordsAnalyzed: number;
};

export function logAnalysis(entry: LogEntry) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  console.group(`[audit] ${entry.queryType} — ${id}`);
  console.log('question:', entry.userQuestion);
  console.log('prompt:', entry.generatedPrompt);
  console.log('response:', entry.engineResponse);
  console.log('records:', entry.recordsAnalyzed);
  console.log('ms:', entry.processingTimeMs);
  console.groupEnd();
}
