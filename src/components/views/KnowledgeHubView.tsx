"use client";

import React, { useState } from "react";
import {
  Library,
  BookOpen,
  Download,
  Search,
  FileText,
  Star,
  RotateCw,
  Check,
  Calendar,
} from "lucide-react";

interface KnowledgeHubViewProps {
  isLightMode: boolean;
  activeSubPageId?: string;
  onSelectSubPage?: (id: string) => void;
}

export const KnowledgeHubView: React.FC<KnowledgeHubViewProps> = ({
  isLightMode,
  activeSubPageId = "library",
}) => {
  const [filterQuery, setFilterQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);
  const [renewedIds, setRenewedIds] = useState<string[]>([]);

  const categories = [
    { id: "all", label: "All Resources" },
    { id: "notes", label: "Lecture Notes" },
    { id: "papers", label: "Solved Papers" },
    { id: "books", label: "E-Books" },
    { id: "cheatsheets", label: "Cheat Sheets" },
  ];

  const studyResources = [
    {
      id: "res-1",
      category: "notes",
      title: "Distributed Systems & Raft Consensus Annotated Slides",
      course: "CS601",
      author: "Dr. A. Sharma",
      downloads: 412,
      rating: 4.9,
      type: "PDF Slide Deck",
      size: "14.2 MB",
      badge: "Verified Faculty",
    },
    {
      id: "res-2",
      category: "papers",
      title: "Previous 10-Year Solved End-Sem Question Papers (2014-2024)",
      course: "CS602 Compiler Design",
      author: "Dept Examination Cell",
      downloads: 1240,
      rating: 5.0,
      type: "Archive ZIP",
      size: "38.5 MB",
      badge: "High Yield",
    },
    {
      id: "res-3",
      category: "books",
      title: "Machine Learning Mathematical Foundations: Linear Algebra & Calculus",
      course: "CS603",
      author: "Stanford CS229 Reference Pack",
      downloads: 890,
      rating: 4.8,
      type: "E-Book",
      size: "8.4 MB",
      badge: "Core Reference",
    },
    {
      id: "res-4",
      category: "cheatsheets",
      title: "Database Internals: Storage Engines & B-Tree Concurrency",
      course: "CS604",
      author: "Prof. R. Vance",
      downloads: 654,
      rating: 4.9,
      type: "Cheat Sheet",
      size: "4.1 MB",
      badge: "Exam Prep",
    },
    {
      id: "res-5",
      category: "notes",
      title: "Computer Networks: TCP/IP Stack & BGP Routing Deep-Dive",
      course: "CS605",
      author: "Dr. M. K. Rao",
      downloads: 528,
      rating: 4.9,
      type: "PDF Lecture Notes",
      size: "9.8 MB",
      badge: "Syllabus Standard",
    },
  ];

  const bookLoans = [
    {
      id: "loan-1",
      title: "Operating Systems: Three Easy Pieces",
      author: "Remzi H. Arpaci-Dusseau & Andrea C. Arpaci-Dusseau",
      callNumber: "QA76.76.O63 A77",
      barcode: "#LIB-OS-882",
      dueDate: "24 Apr 2026",
      daysLeft: 8,
      status: "Active Loan",
    },
    {
      id: "loan-2",
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann (O'Reilly)",
      callNumber: "QA76.9.D3 K54",
      barcode: "#LIB-DDIA-419",
      dueDate: "30 Apr 2026",
      daysLeft: 14,
      status: "Active Loan",
    },
  ];

  const filteredResources = studyResources.filter((res) => {
    const matchesCategory = selectedCategory === "all" || res.category === selectedCategory;
    const matchesQuery =
      res.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
      res.course.toLowerCase().includes(filterQuery.toLowerCase()) ||
      res.author.toLowerCase().includes(filterQuery.toLowerCase()) ||
      res.type.toLowerCase().includes(filterQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const toggleDownload = (id: string) => {
    setDownloadedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleRenewBook = (id: string) => {
    if (!renewedIds.includes(id)) {
      setRenewedIds((prev) => [...prev, id]);
    }
  };

  return (
    <div className="flex flex-col gap-6 mt-6 animate-fade-in w-full flex-1">
      {/* Top Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
        <div
          className={`p-5 lg:p-6 rounded-[28px] border transition-colors ${
            isLightMode
              ? "bg-white border-[#E1E8E6] shadow-sm"
              : "bg-[#14161C] border-white/[0.07] shadow-card-dark"
          }`}
        >
          <span className="text-xs text-zinc-400 font-medium block">Digital Library Books</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl lg:text-3xl font-black text-[#D2F800]">14,200+</span>
            <span className="text-xs text-emerald-400 font-medium">IEEE & Springer Access</span>
          </div>
        </div>

        <div
          className={`p-5 lg:p-6 rounded-[28px] border transition-colors ${
            isLightMode
              ? "bg-white border-[#E1E8E6] shadow-sm"
              : "bg-[#14161C] border-white/[0.07] shadow-card-dark"
          }`}
        >
          <span className="text-xs text-zinc-400 font-medium block">Active Book Loans</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className={`text-2xl lg:text-3xl font-black ${isLightMode ? "text-[#010101]" : "text-white"}`}>
              2 Issued
            </span>
            <span className="text-xs text-amber-400 font-medium">Due in 8 & 14 days</span>
          </div>
        </div>

        <div
          className={`p-5 lg:p-6 rounded-[28px] border transition-colors ${
            isLightMode
              ? "bg-white border-[#E1E8E6] shadow-sm"
              : "bg-[#14161C] border-white/[0.07] shadow-card-dark"
          }`}
        >
          <span className="text-xs text-zinc-400 font-medium block">Solved Question Papers</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl lg:text-3xl font-black text-[#8B7CFF]">100%</span>
            <span className="text-xs text-emerald-400 font-medium">Sem 1–6 Covered</span>
          </div>
        </div>

        <div
          className={`p-5 lg:p-6 rounded-[28px] border transition-colors ${
            isLightMode
              ? "bg-white border-[#E1E8E6] shadow-sm"
              : "bg-[#14161C] border-white/[0.07] shadow-card-dark"
          }`}
        >
          <span className="text-xs text-zinc-400 font-medium block">Verified Certifications</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl lg:text-3xl font-black text-emerald-400">4 Badges</span>
            <span className="text-xs text-zinc-400 font-medium">AWS & Coursera</span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Repository Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start flex-1">
        {/* Left Column: Curated Study Materials & Past Papers (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          <div
            className={`p-6 sm:p-7 rounded-[28px] border flex flex-col h-full transition-all ${
              isLightMode
                ? "bg-white border-[#E1E8E6] shadow-sm"
                : "bg-[#14161C] border-white/[0.07] shadow-card-dark"
            }`}
          >
            {/* Header with Search and Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h3 className={`text-lg font-bold flex items-center gap-2 ${isLightMode ? "text-[#010101]" : "text-white"}`}>
                  <Library className="w-5 h-5 text-[#D2F800]" />
                  Curated Study Materials & Model Papers
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Verified syllabus notes, professor annotated slides, and previous exams.
                </p>
              </div>

              {/* Search Bar */}
              <div
                className={`flex items-center px-3.5 py-2 rounded-xl border text-xs shrink-0 ${
                  isLightMode
                    ? "bg-[#F7F9F9] border-[#E1E8E6] text-[#010101]"
                    : "bg-[#0E1015] border-white/10 text-white"
                }`}
              >
                <Search className="w-3.5 h-3.5 text-zinc-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Search materials..."
                  className="bg-transparent focus:outline-none w-36 sm:w-44 placeholder-zinc-500"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? "bg-[#D2F800] text-black shadow-sm"
                      : isLightMode
                      ? "bg-[#F7F9F9] text-zinc-600 hover:text-black hover:bg-[#EAEAEA]"
                      : "bg-white/[0.05] text-zinc-400 hover:text-white hover:bg-white/[0.08]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* List of Resource Cards */}
            <div className="flex-1 flex flex-col gap-3">
              {filteredResources.map((res) => {
                const isDownloaded = downloadedIds.includes(res.id);
                return (
                  <div
                    key={res.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
                      isLightMode
                        ? "bg-[#F7F9F9] border-[#E1E8E6] hover:border-[#233E42]/40"
                        : "bg-[#0E1015] border-white/[0.04] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          isLightMode
                            ? "bg-[#233E42]/10 text-[#233E42]"
                            : "bg-white/[0.05] text-[#D2F800]"
                        }`}
                      >
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-sm font-bold ${isLightMode ? "text-[#010101]" : "text-white"}`}>
                            {res.title}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#D2F800]/20 text-[#D2F800]">
                            {res.badge}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">
                          Course: <span className="font-semibold text-zinc-300">{res.course}</span> • By {res.author} • {res.size}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                      <span className="text-xs text-zinc-400 flex items-center gap-1 font-mono">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {res.rating}
                      </span>
                      <button
                        onClick={() => toggleDownload(res.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          isDownloaded
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : isLightMode
                            ? "bg-[#233E42] text-white hover:bg-[#1b3134]"
                            : "bg-white/10 text-white hover:bg-[#D2F800] hover:text-black"
                        }`}
                      >
                        {isDownloaded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Downloaded
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            Download
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredResources.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-400">
                  <Search className="w-8 h-8 text-zinc-500 mb-2" />
                  <p className="text-sm font-medium">No materials matched your query.</p>
                  <p className="text-xs text-zinc-500 mt-1">Try searching another course code or keyword.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Active Book Loans (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Active Library Book Loans & Due Dates */}
          <div
            className={`p-6 sm:p-7 rounded-[28px] border flex flex-col justify-between transition-all ${
              isLightMode
                ? "bg-white border-[#E1E8E6] shadow-sm"
                : "bg-[#14161C] border-white/[0.07] shadow-card-dark"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-bold flex items-center gap-2 ${isLightMode ? "text-[#010101]" : "text-white"}`}>
                  <BookOpen className="w-5 h-5 text-[#D2F800]" />
                  Active Library Book Loans
                </h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                  2 Issued
                </span>
              </div>

              <div className="space-y-3">
                {bookLoans.map((loan) => {
                  const isRenewed = renewedIds.includes(loan.id);
                  return (
                    <div
                      key={loan.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        isLightMode
                          ? "bg-[#F7F9F9] border-[#E1E8E6]"
                          : "bg-[#0E1015] border-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <h4 className={`text-xs font-bold ${isLightMode ? "text-[#010101]" : "text-zinc-200"}`}>
                            {loan.title}
                          </h4>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            {loan.author}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400 shrink-0">
                          {loan.barcode}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/[0.05]">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <Calendar className="w-3.5 h-3.5 text-[#D2F800]" />
                          <span>
                            Due:{" "}
                            <strong className={isLightMode ? "text-zinc-800" : "text-white"}>
                              {isRenewed ? "Extended (+14 Days)" : loan.dueDate}
                            </strong>{" "}
                            ({isRenewed ? "28 days left" : `${loan.daysLeft} days left`})
                          </span>
                        </div>

                        <button
                          onClick={() => handleRenewBook(loan.id)}
                          disabled={isRenewed}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                            isRenewed
                              ? "bg-emerald-500/20 text-emerald-400 cursor-default"
                              : isLightMode
                              ? "bg-[#233E42] text-white hover:bg-[#1b3134]"
                              : "bg-white/10 text-white hover:bg-[#D2F800] hover:text-black"
                          }`}
                        >
                          {isRenewed ? (
                            <>
                              <Check className="w-3 h-3" />
                              Renewed
                            </>
                          ) : (
                            <>
                              <RotateCw className="w-3 h-3" />
                              Renew Loan
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
