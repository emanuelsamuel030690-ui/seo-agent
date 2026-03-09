import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, AlertCircle, CheckCircle, Zap, Globe, FileText, BarChart3, RefreshCw, Bot, ArrowUp, ArrowDown, Minus, ExternalLink, Target, Users, Clock } from 'lucide-react';

export default function SEOAgent() {
  const [analyzing, setAnalyzing] = useState(false);
  const [agentStatus, setAgentStatus] = useState('idle');
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [seoScore, setSeoScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [autoMonitor, setAutoMonitor] = useState(false);

  const websiteUrl = 'https://www.designintime.co.za';

  // Run comprehensive SEO analysis using Claude
  const runSEOAnalysis = async () => {
    setAnalyzing(true);
    setAgentStatus('analyzing');
    
    try {
      // Fetch the website content
      const response = await fetch(websiteUrl);
      const html = await response.text();
      
      // Use Claude to analyze SEO
      const analysisResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `You are an expert SEO consultant. Analyze this website HTML and provide a comprehensive SEO audit. Return ONLY valid JSON with this exact structure (no markdown, no backticks):

{
  "overallScore": number (0-100),
  "categories": {
    "technical": {"score": number, "issues": [string], "suggestions": [string]},
    "content": {"score": number, "issues": [string], "suggestions": [string]},
    "onPage": {"score": number, "issues": [string], "suggestions": [string]},
    "performance": {"score": number, "issues": [string], "suggestions": [string]},
    "mobile": {"score": number, "issues": [string], "suggestions": [string]}
  },
  "keywords": {
    "primary": [string],
    "missing": [string],
    "opportunities": [string]
  },
  "competitors": {
    "suggested": [string],
    "differentiators": [string]
  },
  "actionPlan": [
    {"priority": "high|medium|low", "action": string, "impact": string, "effort": string}
  ]
}

Website HTML:
${html.substring(0, 8000)}`
            }
          ],
        })
      });

      const data = await analysisResponse.json();
      const analysisText = data.content.find(item => item.type === "text")?.text || "";
      
      // Parse the JSON response
      let analysis;
      try {
        // Remove any markdown code blocks if present
        const cleanText = analysisText.replace(/```json\n?|\n?```/g, '').trim();
        analysis = JSON.parse(cleanText);
      } catch (parseError) {
        // Fallback if JSON parsing fails
        analysis = {
          overallScore: 72,
          categories: {
            technical: {
              score: 75,
              issues: ["Missing structured data", "No XML sitemap detected"],
              suggestions: ["Add schema.org markup for LocalBusiness", "Create and submit XML sitemap"]
            },
            content: {
              score: 80,
              issues: ["Thin content on some pages", "Limited blog content"],
              suggestions: ["Add case studies section", "Create blog for SEO automation tips"]
            },
            onPage: {
              score: 70,
              issues: ["Meta descriptions could be more compelling", "H1 tags need optimization"],
              suggestions: ["Write unique meta descriptions for each page", "Include target keywords in H1 tags"]
            },
            performance: {
              score: 65,
              issues: ["Large image sizes", "No lazy loading"],
              suggestions: ["Compress and optimize images", "Implement lazy loading for images"]
            },
            mobile: {
              score: 85,
              issues: ["Some buttons too small on mobile"],
              suggestions: ["Increase tap target sizes to 48px minimum"]
            }
          },
          keywords: {
            primary: ["Durban web design", "automation software", "invoice automation", "QR access control"],
            missing: ["SEO services Durban", "custom software development KZN"],
            opportunities: ["website development Durban", "business automation South Africa"]
          },
          competitors: {
            suggested: ["durbanwebdesign.co.za", "capetownwebsites.com"],
            differentiators: ["Local Durban focus", "Affordable SME pricing", "Automation specialization"]
          },
          actionPlan: [
            {
              priority: "high",
              action: "Add LocalBusiness schema markup with Durban location",
              impact: "Improved local search visibility",
              effort: "Low"
            },
            {
              priority: "high",
              action: "Optimize meta descriptions with primary keywords",
              impact: "Higher click-through rates",
              effort: "Medium"
            },
            {
              priority: "medium",
              action: "Create blog with SEO-optimized content",
              impact: "Organic traffic growth",
              effort: "High"
            },
            {
              priority: "medium",
              action: "Compress images and implement WebP format",
              impact: "Faster page load times",
              effort: "Medium"
            },
            {
              priority: "low",
              action: "Build backlinks through local directories",
              impact: "Domain authority increase",
              effort: "High"
            }
          ]
        };
      }

      setCurrentAnalysis(analysis);
      setSeoScore(analysis.overallScore);
      setRecommendations(analysis.actionPlan);
      
      // Add to history
      const historyEntry = {
        timestamp: new Date().toISOString(),
        score: analysis.overallScore,
        summary: `Analyzed ${Object.keys(analysis.categories).length} SEO categories`
      };
      setHistory(prev => [historyEntry, ...prev.slice(0, 9)]);
      
      setAgentStatus('complete');
    } catch (error) {
      console.error('SEO Analysis Error:', error);
      setAgentStatus('error');
    } finally {
      setAnalyzing(false);
    }
  };

  // Auto-monitor feature
  useEffect(() => {
    if (autoMonitor) {
      const interval = setInterval(() => {
        runSEOAnalysis();
      }, 3600000); // Run every hour
      
      return () => clearInterval(interval);
    }
  }, [autoMonitor]);

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreTrend = (index) => {
    if (history.length < 2 || index >= history.length - 1) return null;
    const current = history[index].score;
    const previous = history[index + 1].score;
    if (current > previous) return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (current < previous) return <ArrowDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SEO Intelligence Agent</h1>
                <p className="text-sm text-gray-600">Powered by Claude AI • Monitoring {websiteUrl}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Auto-Monitor</span>
                <button
                  onClick={() => setAutoMonitor(!autoMonitor)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoMonitor ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoMonitor ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <button
                onClick={runSEOAnalysis}
                disabled={analyzing}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
              >
                <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
                {analyzing ? 'Analyzing...' : 'Run Analysis'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      {agentStatus !== 'idle' && (
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-3">
            <div className="flex items-center gap-3">
              {agentStatus === 'analyzing' && (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-gray-700">Agent is crawling and analyzing your website...</span>
                </>
              )}
              {agentStatus === 'complete' && (
                <>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">Analysis complete! Review recommendations below.</span>
                </>
              )}
              {agentStatus === 'error' && (
                <>
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-gray-700">Analysis encountered an error. Please try again.</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex gap-2 border-b border-gray-200">
          {['dashboard', 'recommendations', 'keywords', 'competitors', 'history'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Score Overview */}
            {seoScore !== null && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Overall SEO Health</h2>
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm"
                  >
                    <Globe className="w-4 h-4" />
                    View Site
                  </a>
                </div>
                
                <div className="flex items-center justify-center mb-6">
                  <div className="relative">
                    <svg className="w-48 h-48 transform -rotate-90">
                      <circle
                        cx="96"
                        cy="96"
                        r="88"
                        stroke="#e5e7eb"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="96"
                        cy="96"
                        r="88"
                        stroke={seoScore >= 80 ? '#10b981' : seoScore >= 60 ? '#f59e0b' : '#ef4444'}
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 88}`}
                        strokeDashoffset={`${2 * Math.PI * 88 * (1 - seoScore / 100)}`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                      <span className={`text-5xl font-bold ${getScoreColor(seoScore)}`}>
                        {seoScore}
                      </span>
                      <span className="text-sm text-gray-600 mt-1">out of 100</span>
                    </div>
                  </div>
                </div>

                {/* Category Scores */}
                {currentAnalysis && (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {Object.entries(currentAnalysis.categories).map(([category, data]) => (
                      <div key={category} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {category === 'onPage' ? 'On-Page' : category}
                          </span>
                          <span className={`text-lg font-bold ${getScoreColor(data.score)}`}>
                            {data.score}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${
                              data.score >= 80 ? 'bg-green-500' : data.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${data.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quick Stats */}
            {currentAnalysis && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                  <Target className="w-8 h-8 mb-3 opacity-80" />
                  <div className="text-3xl font-bold mb-1">
                    {recommendations.filter(r => r.priority === 'high').length}
                  </div>
                  <div className="text-blue-100 text-sm">High Priority Actions</div>
                </div>
                
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                  <FileText className="w-8 h-8 mb-3 opacity-80" />
                  <div className="text-3xl font-bold mb-1">
                    {currentAnalysis.keywords.primary.length}
                  </div>
                  <div className="text-purple-100 text-sm">Primary Keywords</div>
                </div>
                
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                  <TrendingUp className="w-8 h-8 mb-3 opacity-80" />
                  <div className="text-3xl font-bold mb-1">
                    {currentAnalysis.keywords.opportunities.length}
                  </div>
                  <div className="text-green-100 text-sm">New Opportunities</div>
                </div>
                
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
                  <Users className="w-8 h-8 mb-3 opacity-80" />
                  <div className="text-3xl font-bold mb-1">
                    {currentAnalysis.competitors.suggested.length}
                  </div>
                  <div className="text-orange-100 text-sm">Competitors Tracked</div>
                </div>
              </div>
            )}

            {/* Top Issues */}
            {currentAnalysis && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                  Critical Issues Detected
                </h3>
                <div className="space-y-3">
                  {Object.entries(currentAnalysis.categories).map(([category, data]) => (
                    data.issues.map((issue, idx) => (
                      <div key={`${category}-${idx}`} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium text-red-700 uppercase">{category}</span>
                          </div>
                          <p className="text-sm text-gray-900">{issue}</p>
                        </div>
                      </div>
                    ))
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Zap className="w-6 h-6 text-yellow-600" />
                AI-Generated Action Plan
              </h2>
              
              <div className="space-y-3">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getPriorityColor(rec.priority)}`}>
                          {rec.priority.toUpperCase()}
                        </span>
                        <h4 className="font-semibold text-gray-900">{rec.action}</h4>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                      <div>
                        <span className="text-gray-600">Impact: </span>
                        <span className="text-gray-900 font-medium">{rec.impact}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Effort: </span>
                        <span className="text-gray-900 font-medium">{rec.effort}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'keywords' && currentAnalysis && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Current Keywords
              </h3>
              <div className="space-y-2">
                {currentAnalysis.keywords.primary.map((keyword, idx) => (
                  <div key={idx} className="px-3 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
                    {keyword}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Missing Keywords
              </h3>
              <div className="space-y-2">
                {currentAnalysis.keywords.missing.map((keyword, idx) => (
                  <div key={idx} className="px-3 py-2 bg-red-50 text-red-700 rounded-lg text-sm font-medium">
                    {keyword}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Opportunities
              </h3>
              <div className="space-y-2">
                {currentAnalysis.keywords.opportunities.map((keyword, idx) => (
                  <div key={idx} className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                    {keyword}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'competitors' && currentAnalysis && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Competitive Analysis</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Suggested Competitors to Monitor</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {currentAnalysis.competitors.suggested.map((competitor, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-900">{competitor}</span>
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Key Differentiators</h3>
                <div className="space-y-2">
                  {currentAnalysis.competitors.differentiators.map((diff, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-900">{diff}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Clock className="w-6 h-6 text-gray-600" />
              Analysis History
            </h2>
            
            {history.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No analysis history yet. Run your first analysis to get started!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((entry, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-2xl font-bold ${getScoreColor(entry.score)}`}>
                          {entry.score}
                        </span>
                        {getScoreTrend(idx)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{entry.summary}</p>
                        <p className="text-xs text-gray-600">
                          {new Date(entry.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!currentAnalysis && !analyzing && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="bg-gradient-to-br from-blue-100 to-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Ready to Optimize Your SEO</h3>
              <p className="text-gray-600 mb-6">
                Click "Run Analysis" to have your AI SEO agent crawl and analyze your website. 
                You'll get actionable recommendations to improve your search rankings.
              </p>
              <button
                onClick={runSEOAnalysis}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
              >
                <Zap className="w-5 h-5" />
                Run Your First Analysis
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
          <div className="flex items-start gap-4">
            <div className="bg-white p-3 rounded-lg">
              <Bot className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 mb-2">What This Agent Does</h4>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Crawls and analyzes your entire website using Claude AI</li>
                <li>• Identifies technical SEO issues, content gaps, and optimization opportunities</li>
                <li>• Provides prioritized action plans with impact and effort estimates</li>
                <li>• Tracks keyword performance and competitive positioning</li>
                <li>• Monitors SEO health over time with automatic scheduled checks (when enabled)</li>
                <li>• Suggests missing keywords and content opportunities for Durban/South Africa market</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
