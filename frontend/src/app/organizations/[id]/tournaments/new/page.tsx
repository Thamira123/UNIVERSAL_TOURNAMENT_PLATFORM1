"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams, useParams, useRouter } from "next/navigation";
import { AppShell, ErrorMessage, LoadingPanel } from "@/components/app-shell";
import { api, getAccessToken, jsonBody } from "@/lib/api";

export default function NewTournamentPage() {
  return <Suspense fallback={<AppShell title="Create a tournament" subtitle="A tournament belongs to one organization. Add events after creating it."><LoadingPanel /></AppShell>}>
    <NewTournamentForm />
  </Suspense>;
}

function NewTournamentForm() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const [ready, setReady] = useState(false); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const requestedSport = useSearchParams().get("sport");
  const selectedSport = requestedSport === "cricket" || requestedSport === "high-jump" ? requestedSport : "";
  const sport = selectedSport;
  useEffect(() => { if (!getAccessToken()) router.replace("/login"); else void api<{ user: { role: string } }>("/auth/me").then((profile) => { if (profile.user.role === "ADMIN") setReady(true); else router.replace(selectedSport ? `/profile?createSport=${selectedSport}` : "/profile#requests"); }).catch(() => router.replace("/login")); }, [router, selectedSport]);
  const sportName = sport === "cricket" ? "Cricket" : sport === "high-jump" ? "High Jump" : "";
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); setSaving(true); const values = new FormData(event.currentTarget); const payload: Record<string, FormDataEntryValue | string | undefined> = { name: values.get("name") ?? "", description: values.get("description") ?? "", startDate: values.get("startDate") ?? "", sportKey: sport || undefined, format: values.get("format")?.toString(), teamCount: values.get("teamCount")?.toString(), endDate: values.get("endDate")?.toString(), venue: values.get("venue")?.toString(), category: values.get("category")?.toString(), gender: values.get("gender")?.toString(), ageGroup: values.get("ageGroup")?.toString() }; try { const tournament = await api<{ id: string }>(`/organizations/${id}/tournaments`, { method: "POST", body: jsonBody(payload) }); router.push(`/tournaments/${tournament.id}`); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create tournament."); } finally { setSaving(false); } }
  return <AppShell title={sportName ? `Create ${sportName} ${sport === "cricket" ? "tournament" : "competition"}` : "Create a tournament"} subtitle="A tournament belongs to one organization. Add events after creating it.">{!ready ? <LoadingPanel /> : <><ErrorMessage>{error}</ErrorMessage><form className="workspace-form sport-create-form" onSubmit={submit}>
    {sportName && <div className="sport-selected-callout"><span>{sport === "cricket" ? "🏏" : "↗"}</span><div><small>SELECTED SPORT</small><strong>{sportName}</strong></div></div>}
    <label>{sport === "high-jump" ? "Competition name" : "Tournament name"}<input name="name" required maxLength={120} placeholder={sport === "high-jump" ? "e.g. University High Jump Championship" : sport === "cricket" ? "e.g. Inter-Club Cricket Cup" : "e.g. Inter-Club Games 2026"} /></label>
    {sport === "cricket" && <div className="form-two-col"><label>Format<select name="format" defaultValue="T20"><option>T20</option><option>ODI</option><option>Test</option><option>League</option><option>Knockout</option><option>League + Knockout</option></select></label><label>Number of teams<input name="teamCount" type="number" min="2" max="1000" placeholder="e.g. 8" /></label></div>}
    {sport === "high-jump" && <div className="form-two-col"><label>Category<select name="category" defaultValue="Open"><option>Open</option><option>Men&apos;s High Jump</option><option>Women&apos;s High Jump</option></select></label><label>Gender<select name="gender" defaultValue="Open"><option>Open</option><option>Men</option><option>Women</option><option>Mixed</option></select></label><label>Age group<select name="ageGroup" defaultValue="Open"><option>Open</option><option>Under 20</option><option>Under 23</option></select></label></div>}
    <div className="form-two-col"><label>{sport === "high-jump" ? "Competition date" : "Start date"}<input name="startDate" type="date" required /></label>{sport === "cricket" && <label>End date<input name="endDate" type="date" /></label>}</div>
    {sport && <label>Venue<input name="venue" maxLength={160} placeholder="e.g. University sports ground" /></label>}
    <label>Overview <span className="small-label">OPTIONAL</span><textarea name="description" maxLength={1000} placeholder="What should participants know?" /></label>
    <div className="workspace-callout">As a platform administrator, you can create the tournament and manage its event setup.</div><button className="workspace-primary" disabled={saving} type="submit">{saving ? "Creating…" : sport === "high-jump" ? "Create competition" : "Create tournament"}<span>→</span></button></form></>}</AppShell>;
}
