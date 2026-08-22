"use client";

import * as React from "react";
import Link from "next/link";
import { searchPrescriptionsAction } from "@/actions/prescriptions";
import { PrescriptionWithPatient } from "@/types/prescription";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search,
  Pill,
  Star,
  Calendar,
  Phone,
  User,
  FileText,
  Tag,
  ChevronRight,
  Filter,
  Loader2,
  Sparkles,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function SearchPage() {
  const [query, setQuery] = React.useState("");
  const [filterTag, setFilterTag] = React.useState<string | null>(null);
  const [onlyImportant, setOnlyImportant] = React.useState(false);
  const [results, setResults] = React.useState<PrescriptionWithPatient[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSearch = async (searchStr: string) => {
    try {
      setIsLoading(true);
      const data = await searchPrescriptionsAction(searchStr);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    handleSearch("");
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    handleSearch(val);
  };

  // Collect all unique tags for quick filter chips
  const allTags = Array.from(
    new Set(results.flatMap((r) => r.tags || []))
  );

  const filteredResults = results.filter((r) => {
    if (onlyImportant && !r.important) return false;
    if (filterTag && (!r.tags || !r.tags.includes(filterTag))) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <Search className="h-7 w-7 text-blue-600" />
          Search Prescription History
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Search across patient names, phone numbers, medicine names, clinical tags, and dates.
        </p>
      </div>

      {/* Search Input and Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
          <Input
            placeholder="Type patient name, phone, medicine (e.g. Augmentin, Dolo), or symptom..."
            value={query}
            onChange={handleInputChange}
            className="pl-12 h-12 text-sm rounded-2xl shadow-sm border-slate-300 focus-visible:ring-blue-500 bg-white"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                handleSearch("");
              }}
              className="absolute right-4 top-3.5 text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" /> Filters:
          </span>

          <button
            type="button"
            onClick={() => setOnlyImportant(!onlyImportant)}
            className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-all ${
              onlyImportant
                ? "bg-amber-100 text-amber-900 border border-amber-300"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Star
              className={`h-3 w-3 ${
                onlyImportant ? "fill-amber-500 text-amber-500" : "text-slate-400"
              }`}
            />
            <span>Important Only</span>
          </button>

          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setFilterTag(filterTag === tag ? null : tag)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                filterTag === tag
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              #{tag}
            </button>
          ))}

          {(filterTag || onlyImportant) && (
            <button
              type="button"
              onClick={() => {
                setFilterTag(null);
                setOnlyImportant(false);
              }}
              className="text-xs text-blue-600 hover:underline font-semibold ml-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Found {filteredResults.length} prescription records</span>
          {isLoading && (
            <span className="flex items-center gap-1 text-blue-600 font-semibold">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Searching...
            </span>
          )}
        </div>

        {filteredResults.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            <Search className="h-10 w-10 mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-semibold">No matching prescriptions found</p>
            <p className="text-xs text-slate-400 mt-1">
              Try searching with another keyword or clearing active filters.
            </p>
          </div>
        ) : (
          filteredResults.map((pr) => (
            <Link key={pr.id} href={`/prescriptions/${pr.id}`} className="block group">
              <Card className="hover:border-blue-400 hover:shadow-md transition-all">
                <CardContent className="p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-center space-x-2.5">
                      <div className="h-8 w-8 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center">
                        {pr.patient?.name ? pr.patient.name.charAt(0) : "P"}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-sm">
                          {pr.patient?.name || "Patient Record"}
                        </span>
                        {pr.patient && (
                          <span className="text-xs text-slate-500 ml-2">
                            ({pr.patient.age}y, {pr.patient.gender}) • {pr.patient.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 text-xs">
                      {pr.important && (
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-800 border-amber-300 text-[10px]"
                        >
                          <Star className="h-3 w-3 fill-amber-500 mr-1" /> Important
                        </Badge>
                      )}
                      <span className="text-slate-400 font-medium">{formatDate(pr.created_at)}</span>
                    </div>
                  </div>

                  {/* Summary Snippet */}
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 font-sans">
                    {pr.ai_summary || pr.corrected_text.slice(0, 160)}
                  </p>

                  {/* Medicines Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <Pill className="h-3.5 w-3.5 text-blue-600 mr-0.5" />
                    {pr.medicines_json &&
                      pr.medicines_json.map((m, idx) => (
                        <Badge
                          key={idx}
                          variant={m.isUncertain ? "uncertain" : "medical"}
                          className="text-[11px] py-0 px-2 font-medium"
                        >
                          {m.name} {m.dosage ? `(${m.dosage})` : ""}
                        </Badge>
                      ))}
                  </div>

                  {/* Tags & Action */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <div className="flex flex-wrap gap-1">
                      {pr.tags?.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
                      <span>View Record &amp; PDF</span>
                      <ChevronRight className="h-4 w-4 ml-0.5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
