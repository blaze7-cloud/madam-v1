import React, { useState } from "react";
import {
  BookOpen,
  Search,
  Clock,
  Tag,
  ArrowRight,
  X,
  Bookmark,
  CheckCircle2,
  Share2,
} from "lucide-react";
import { ARTICLES_DATA, type Article } from "@/src/data/articles";

export const EducationPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [savedArticleIds, setSavedArticleIds] = useState<string[]>([]);

  const categories = [
    { id: "all", label: "All Guides" },
    { id: "cycle_basics", label: "Cycle Basics" },
    { id: "fertility", label: "Fertility & Conception" },
    { id: "hormones", label: "Hormones & PMS" },
    { id: "wellness", label: "Nutrition & Movement" },
    { id: "contraception", label: "Contraceptive Choices" },
  ];

  const filteredArticles = ARTICLES_DATA.filter((article) => {
    const matchesCategory =
      selectedCategory === "all" || article.category === selectedCategory;
    const matchesQuery =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesQuery;
  });

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedArticleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-[#BE123C]">
          Evidence-Based Reproductive Science
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-0.5">
          Health & Hormone Library
        </h1>
        <p className="text-sm text-gray-500 mt-1 max-w-2xl">
          Clinical guides, endocrinology breakthroughs, and lifestyle protocols designed to help you decode every phase of your cycle.
        </p>

        {/* Search & Category Filter Bar */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search guides by topic, hormone (e.g. estrogen, BBT, PMDD)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#BE123C] focus:bg-white"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? "bg-[#BE123C] text-white shadow-xs"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/60"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.map((article) => {
          const isSaved = savedArticleIds.includes(article.id);

          return (
            <div
              key={article.id}
              onClick={() => setActiveArticle(article)}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs hover:shadow-md hover:border-rose-100 transition-all flex flex-col justify-between cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-[#FFF1F2] text-[#881337] rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {article.category.replace("_", " ")}
                    </span>
                    <span className="text-[11px] text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {article.readTimeMinutes} min read
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => toggleBookmark(article.id, e)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isSaved ? "text-[#BE123C] bg-rose-50" : "text-gray-300 hover:text-gray-600"
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? "fill-[#BE123C]" : ""}`} />
                  </button>
                </div>

                <h3 className="text-base font-bold text-gray-900 group-hover:text-[#BE123C] transition-colors leading-snug">
                  {article.title}
                </h3>
                <p className="text-xs text-gray-500 mt-2 line-clamp-3 leading-relaxed">
                  {article.summary}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] text-gray-400 font-medium truncate max-w-[170px]">
                  {article.author}
                </span>
                <span className="text-xs font-bold text-[#BE123C] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Read <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredArticles.length === 0 && (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100 text-gray-500">
          <BookOpen className="w-8 h-8 mx-auto text-gray-300 mb-2" />
          <p className="font-semibold text-gray-800 text-sm">No articles matched your search</p>
          <p className="text-xs text-gray-500 mt-1">Try clearing your filters or search terms.</p>
        </div>
      )}

      {/* Reader Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-2xl max-h-[88vh] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#FFF1F2] text-[#881337] rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {activeArticle.category.replace("_", " ")}
                </span>
                <span className="text-xs text-gray-400 font-mono">
                  {activeArticle.readTimeMinutes} min read
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="w-8 h-8 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Article Content */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 max-h-[calc(88vh-80px)]">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight">
                  {activeArticle.title}
                </h2>
                <p className="text-xs text-gray-500 mt-1.5 font-medium italic">
                  {activeArticle.subtitle}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-3 pt-3 border-t border-gray-100 font-mono">
                  <span>Author: {activeArticle.author}</span>
                  <span>•</span>
                  <span>Published: {activeArticle.publishedDate}</span>
                </div>
              </div>

              {/* Body Paragraphs */}
              <div className="space-y-4 text-xs sm:text-sm text-gray-700 leading-relaxed">
                {activeArticle.content.map((para, i) => (
                  <p key={i} className="leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              {/* Tags */}
              <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center gap-2">
                <span className="text-xs text-gray-400 font-medium">Topic Tags:</span>
                {activeArticle.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
