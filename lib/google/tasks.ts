export interface GoogleTaskItem {
  id: string;
  title: string;
  notes?: string;
  due?: string; // ISO date-time or date
  status: string; // e.g. "needsAction" or "completed"
  updated?: string;
}

export async function fetchGoogleTasks(accessToken: string): Promise<GoogleTaskItem[]> {
  try {
    const url = "https://www.googleapis.com/tasks/v1/lists/@default/tasks?showCompleted=false";

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Google Tasks API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const items = data.items || [];

    return items.map((item: {
      id?: string;
      title?: string;
      notes?: string;
      due?: string;
      status?: string;
      updated?: string;
    }) => ({
      id: item.id || "",
      title: item.title || "Untitled Task",
      notes: item.notes || undefined,
      due: item.due || undefined,
      status: item.status || "needsAction",
      updated: item.updated || undefined,
    }));
  } catch (error) {
    console.error("[Finisieve] Failed to fetch Google Tasks:", error);
    throw error;
  }
}
