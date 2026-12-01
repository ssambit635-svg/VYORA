import type { DemoScene, Health, InferenceResult } from '../types'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')

function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}

function resolveApiAsset(path: string): string {
  return API_BASE_URL && path.startsWith('/api/') ? apiUrl(path) : path
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(await friendlyError(response))
  return response.json() as Promise<T>
}

async function friendlyError(response: Response): Promise<string> {
  try {
    const data = await response.json()
    if (data?.detail) return Array.isArray(data.detail) ? data.detail[0]?.msg ?? 'Request failed' : String(data.detail)
  } catch {
    /* fall through */
  }
  if (response.status === 404) {
    return 'The API route was not found. On a Vercel-hosted frontend, set VITE_API_BASE_URL to the deployed FastAPI origin, or serve the built frontend from FastAPI.'
  }
  return `Request failed (${response.status}). Check that the API service is reachable.`
}

export async function fetchHealth(): Promise<Health> {
  return getJson<Health>(apiUrl('/api/health'))
}

export async function fetchScenes(): Promise<DemoScene[]> {
  const data = await getJson<{ scenes: DemoScene[] }>(apiUrl('/api/demo-scenes'))
  return data.scenes.map((scene) => ({ ...scene, image_url: resolveApiAsset(scene.image_url) }))
}

export async function runInference(input: { file?: File; sceneId?: string }): Promise<InferenceResult> {
  const body = new FormData()
  if (input.file) body.append('file', input.file)
  if (input.sceneId) body.append('demo_scene_id', input.sceneId)
  body.append('source_type', input.file ? 'upload' : 'demo')

  const response = await fetch(apiUrl('/api/infer'), { method: 'POST', body })
  if (!response.ok) throw new Error(await friendlyError(response))
  const result = await response.json() as InferenceResult
  return {
    ...result,
    urls: Object.fromEntries(Object.entries(result.urls).map(([key, value]) => [
      key,
      typeof value === 'string' ? resolveApiAsset(value) : value,
    ])) as InferenceResult['urls'],
  }
}
