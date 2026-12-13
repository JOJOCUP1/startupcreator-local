"use client";

import { useState } from "react";
import { UserButton } from "@clerk/nextjs";
import { 
  ShieldCheck, 
  Plus, 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  FileText, 
  History, 
  MoreVertical,
  ArrowUpRight,
  ExternalLink,
  Loader2
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanUrl, setScanUrl] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanUrl) return;
    
    setIsScanning(true);
    setScanResult(null);
    
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        body: JSON.stringify({ url: scanUrl }),
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        throw new Error("Scan failed");
      }
      
      const data = await response.json();
      setScanResult(data);
    } catch (error) {
      console.error(error);
      alert("Failed to scan site. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Sidebar / Top Nav */}
      <header className="h-16 border-b bg-white flex items-center px-6 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          <span className="font-bold text-lg">AccessibilityGuard</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <UserButton />
        </div>
      </header>

      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500">Monitoring your business compliance status.</p>
          </div>
          <button 
            onClick={() => {}} 
            className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Site
          </button>
        </div>

        {/* Quick Scan Input */}
        <div className="bg-white p-6 rounded-xl border shadow-sm mb-10">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search className="h-5 w-5 text-blue-600" />
            On-Demand Scan
          </h2>
          <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              placeholder="https://yourwebsite.com"
              className="flex-1 h-11 px-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
              value={scanUrl}
              onChange={(e) => setScanUrl(e.target.value)}
              required
            />
            <button 
              type="submit" 
              disabled={isScanning}
              className="h-11 px-8 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-400 flex items-center justify-center min-w-[140px]"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Scanning...
                </>
              ) : (
                "Run Scan"
              )}
            </button>
          </form>
          <p className="text-xs text-gray-400 mt-3 italic">
            Note: First scan might take 10-20 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Status */}
          <div className="lg:col-span-2 space-y-8">
            {scanResult ? (
              <div className="bg-white rounded-xl border shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-xl">{new URL(scanResult.url).hostname}</h3>
                    <p className="text-sm text-gray-500">Last scan: {new Date(scanResult.timestamp).toLocaleString()}</p>
                  </div>
                  <div className={`h-16 w-16 rounded-full flex items-center justify-center border-4 ${
                    scanResult.score > 90 ? 'border-green-500 text-green-600' : 
                    scanResult.score > 70 ? 'border-yellow-500 text-yellow-600' : 'border-red-500 text-red-600'
                  } bg-white font-bold text-xl`}>
                    {scanResult.score}
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="p-4 bg-red-50 rounded-lg border border-red-100">
                      <div className="text-red-600 font-bold text-2xl">{scanResult.violations.length}</div>
                      <div className="text-red-500 text-xs font-medium uppercase tracking-wider">Violations</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                      <div className="text-green-600 font-bold text-2xl">{scanResult.passes}</div>
                      <div className="text-green-500 text-xs font-medium uppercase tracking-wider">Passes</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                      <div className="text-blue-600 font-bold text-2xl">{scanResult.incomplete + scanResult.inapplicable}</div>
                      <div className="text-blue-500 text-xs font-medium uppercase tracking-wider">Filtered</div>
                    </div>
                  </div>

                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    Critical Issues to Fix
                  </h4>
                  <div className="space-y-3">
                    {scanResult.violations.length > 0 ? scanResult.violations.map((v: any, i: number) => (
                      <div key={i} className="p-4 border rounded-lg hover:border-blue-200 transition-colors bg-white group">
                        <div className="flex justify-between items-start mb-2">
                          <span className="inline-block px-2 py-1 rounded bg-red-100 text-red-700 text-[10px] font-bold uppercase tracking-wide">
                            {v.impact}
                          </span>
                          <span className="text-[10px] text-gray-400 group-hover:text-blue-500 transition-colors flex items-center gap-1">
                            {v.id} <ArrowUpRight className="h-2 w-2" />
                          </span>
                        </div>
                        <h5 className="font-bold text-gray-900 mb-1">{v.help}</h5>
                        <p className="text-sm text-gray-500 mb-3">{v.description}</p>
                        <div className="flex items-center gap-2">
                           <code className="text-[10px] bg-gray-100 p-1 rounded font-mono text-gray-600 truncate max-w-md">
                            {v.nodes[0]?.html}
                           </code>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-10 bg-green-50 rounded-lg border border-green-100">
                        <CheckCircle className="h-10 w-10 text-green-500 mx-auto mb-3" />
                        <p className="font-bold text-green-700">No violations found!</p>
                        <p className="text-green-600 text-sm">Your site meets the core WCAG standards.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border shadow-sm p-20 text-center flex flex-col items-center justify-center">
                <div className="h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                  <ShieldCheck className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold mb-2">No active monitoring</h3>
                <p className="text-gray-500 max-w-sm mb-8">Enter your URL above to run your first automated accessibility scan and start your Good Faith Effort log.</p>
              </div>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-8">
            {/* Good Faith Effort Log */}
            <div className="bg-gray-900 rounded-xl p-6 text-white shadow-xl">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-400" />
                Good Faith Effort Log
              </h3>
              <p className="text-gray-400 text-sm mb-6">
                Proving your commitment to accessibility in the face of litigation.
              </p>
              
              <div className="space-y-4 mb-8">
                <div className="flex gap-3 items-start">
                  <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5" />
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Today</div>
                    <div className="text-sm">Account created. Initial monitoring plan selected.</div>
                  </div>
                </div>
                {scanResult && (
                  <div className="flex gap-3 items-start">
                    <div className="h-2 w-2 rounded-full bg-green-500 mt-1.5" />
                    <div>
                      <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                      <div className="text-sm">Automated scan completed for {new URL(scanResult.url).hostname}. {scanResult.violations.length} violations logged.</div>
                    </div>
                  </div>
                )}
              </div>
              
              <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
                <History className="h-4 w-4" />
                Export Legal Audit
              </button>
            </div>

            {/* Compliance Stats */}
            <div className="bg-white rounded-xl border p-6 shadow-sm">
              <h3 className="font-bold mb-4">Compliance Score</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">WCAG 2.1 (A/AA)</span>
                    <span className="font-bold">{scanResult ? scanResult.score : 0}%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-1000" 
                      style={{ width: `${scanResult ? scanResult.score : 0}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">ARIA Standards</span>
                    <span className="font-bold">85%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-green-500 w-[85%] h-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
