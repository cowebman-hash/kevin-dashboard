import { NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

const TODOS_FILE = path.join(process.cwd(), 'data', 'todos.json');

interface Todo {
  id: string;
  text: string;
  source: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

async function getTodos(): Promise<{ active: Todo[]; archived: Todo[] }> {
  try {
    const data = await readFile(TODOS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return { active: [], archived: [] };
  }
}

async function saveTodos(todos: { active: Todo[]; archived: Todo[] }) {
  const dir = path.dirname(TODOS_FILE);
  const { mkdir } = await import('fs/promises');
  await mkdir(dir, { recursive: true });
  await writeFile(TODOS_FILE, JSON.stringify(todos, null, 2));
}

export async function GET() {
  try {
    const data = await getTodos();
    return NextResponse.json({ todos: data.active });
  } catch (error) {
    console.error('Failed to get todos:', error);
    return NextResponse.json({ todos: [] }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, source } = body;

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const todo: Todo = {
      id: `todo_${Date.now()}`,
      text,
      source: source || 'manual',
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const data = await getTodos();
    data.active.push(todo);
    await saveTodos(data);

    return NextResponse.json({ todo });
  } catch (error) {
    console.error('Failed to create todo:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, completed } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const data = await getTodos();
    const todoIndex = data.active.findIndex(t => t.id === id);

    if (todoIndex === -1) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    if (completed) {
      const todo = data.active[todoIndex];
      todo.completed = true;
      todo.completedAt = new Date().toISOString();
      
      // Move to archived
      data.archived.push(todo);
      data.active.splice(todoIndex, 1);

      // TODO: Notify source that task is completed
      // This will be implemented based on the source type
      console.log(`Todo completed: "${todo.text}" (source: ${todo.source})`);
    }

    await saveTodos(data);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update todo:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
