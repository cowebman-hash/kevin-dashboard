import { NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

const PROJECTS_FILE = path.join(process.cwd(), 'data', 'projects.json');

interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'pending' | 'completed' | 'on-hold';
  createdAt: string;
  updatedAt: string;
}

async function getProjects(): Promise<Project[]> {
  try {
    const data = await readFile(PROJECTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveProjects(projects: Project[]) {
  const dir = path.dirname(PROJECTS_FILE);
  const { mkdir } = await import('fs/promises');
  await mkdir(dir, { recursive: true });
  await writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2));
}

export async function GET() {
  try {
    const projects = await getProjects();
    // Only return non-completed projects
    const active = projects.filter(p => p.status !== 'completed');
    return NextResponse.json({ projects: active });
  } catch (error) {
    console.error('Failed to get projects:', error);
    return NextResponse.json({ projects: [] }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, status } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const project: Project = {
      id: `proj_${Date.now()}`,
      name,
      description: description || '',
      status: status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const projects = await getProjects();
    projects.push(project);
    await saveProjects(projects);

    return NextResponse.json({ project });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const projects = await getProjects();
    const projectIndex = projects.findIndex(p => p.id === id);

    if (projectIndex === -1) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    projects[projectIndex] = {
      ...projects[projectIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await saveProjects(projects);

    return NextResponse.json({ project: projects[projectIndex] });
  } catch (error) {
    console.error('Failed to update project:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
