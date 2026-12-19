import { useEffect, useState } from 'react';
import { apiEnabled, fetchEvents, fetchMembers, fetchProjects, fetchRecruitmentOpen } from './api';
import { events as seedEvents, type ClubEvent } from '../data/events';
import { projects as seedProjects, type Project } from '../data/projects';
import { members as seedMembers, type TeamMember } from '../data/team';

export interface Resource<T> {
  data: T;
  loading: boolean;
  /** true when data came from the live API rather than bundled seed fallback */
  live: boolean;
  error: string | null;
}

async function load<T>(path: () => Promise<T>, fallback: T): Promise<Resource<T>> {
  if (!apiEnabled) return { data: fallback, loading: false, live: false, error: null };
  try {
    const data = await path();
    return { data, loading: false, live: true, error: null };
  } catch {
    return { data: fallback, loading: false, live: false, error: 'Live API unreachable — showing bundled content.' };
  }
}

function useResource<T>(loader: () => Promise<T>, fallback: T): Resource<T> {
  const [state, setState] = useState<Resource<T>>({ data: fallback, loading: apiEnabled, live: false, error: null });

  useEffect(() => {
    let alive = true;
    load(loader, fallback).then((res) => { if (alive) setState(res); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}

export function useEvents(): Resource<ClubEvent[]> {
  return useResource(fetchEvents, seedEvents);
}

export function useProjects(): Resource<Project[]> {
  return useResource(fetchProjects, seedProjects);
}

export function useMembers(): Resource<TeamMember[]> {
  return useResource(fetchMembers, seedMembers);
}

/** Recruitment defaults to closed unless the live API says otherwise. */
export function useRecruitmentOpen(): Resource<boolean> {
  return useResource(fetchRecruitmentOpen, false);
}
