import { FileText, Lightbulb, Link as LinkIcon, CheckCircle } from 'lucide-react';

export default function ResearchViewer({ entry }) {
  if (!entry || !entry.ai_response) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 fade-in">
        <div className="text-center">
          <div className="mb-4 animate-pulse">
            <div className="inline-block p-4 rounded-full bg-primary-500/20">
              <FileText className="w-8 h-8 text-primary-400" />
            </div>
          </div>
          <p className="text-lg font-medium text-gray-300">Research results will appear here</p>
          <p className="text-sm text-gray-500 mt-2">Start a new query to see results</p>
        </div>
      </div>
    );
  }

  const { summary, insights, keyFindings, references } = entry.ai_response;

  // Simple Markdown parser to handle headings and spacing without external libraries
  const renderFormattedSummary = (text) => {
    if (!text) return null;
    
    // Split by newlines to process line by line
    return text.split('\n').map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={index} className="h-3" />; // Spacer for empty lines
      
      // Main Heading (##)
      if (trimmed.startsWith('## ')) {
        const content = trimmed.replace(/^##\s+/, '').replace(/\*\*/g, '');
        return (
          <h3 key={index} className="text-xl font-bold text-white mt-6 mb-3 border-b border-white/10 pb-2">
            {content}
          </h3>
        );
      }
      
      // Sub Heading (###)
      if (trimmed.startsWith('### ')) {
        const content = trimmed.replace(/^###\s+/, '').replace(/\*\*/g, '');
        return (
          <h4 key={index} className="text-lg font-bold text-primary-300 mt-4 mb-2">
            {content}
          </h4>
        );
      }
      
      // Bold List Item
      if (trimmed.startsWith('- **') || trimmed.startsWith('* **')) {
        return (
            <p key={index} className="text-gray-300 leading-relaxed mb-2 ml-4">
                <span className="font-bold text-gray-200">{trimmed.replace(/^[-\*]\s\*\*/, '').split('**')[0]}</span>
                {trimmed.split('**')[2] || ''}
            </p>
        )
      }

      // Regular paragraph
      return (
        <p key={index} className="text-gray-300 leading-relaxed mb-2">
          {trimmed.replace(/\*\*/g, '')}
        </p>
      );
    });
  };

  return (
    <div className="w-full space-y-6 px-4 sm:px-0 pb-10">
      {/* Summary */}
      {summary && (
        <div className="card fade-in group w-full">
          <div className="flex items-start gap-3 mb-4">
            <div className="flex-shrink-0 p-2 bg-primary-500/20 rounded-lg group-hover:bg-primary-500/30 transition-colors">
              <FileText className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Research Report</h3>
              <div className="text-xs text-gray-400 mt-0.5">Comprehensive Analysis</div>
            </div>
          </div>
          <div className="prose prose-invert max-w-none">
            {renderFormattedSummary(summary)}
          </div>
        </div>
      )}

      {/* Key Findings */}
      {keyFindings && keyFindings.length > 0 && (
        <div className="card fade-in group border-l-4 border-blue-500/50">
          <div className="flex items-start gap-3 mb-4">
            <div className="flex-shrink-0 p-2 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
              <CheckCircle className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-300">Key Findings</h3>
              <div className="text-xs text-gray-400 mt-0.5">{keyFindings.length} findings discovered</div>
            </div>
          </div>
          <ul className="space-y-3 pl-3">
            {keyFindings.map((finding, index) => (
              <li
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors group/item min-h-[56px]"
              >
                <span className="text-blue-400 mt-0.5 flex-shrink-0 font-bold">•</span>
                <span className="text-gray-300 text-sm group-hover/item:text-blue-100 transition-colors">{finding}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Insights */}
      {insights && insights.length > 0 && (
        <div className="card fade-in group border-l-4 border-yellow-500/50">
          <div className="flex items-start gap-3 mb-4">
            <div className="flex-shrink-0 p-2 bg-yellow-500/20 rounded-lg group-hover:bg-yellow-500/30 transition-colors">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-yellow-300">Insights</h3>
              <div className="text-xs text-gray-400 mt-0.5">{insights.length} insights</div>
            </div>
          </div>
          <ul className="space-y-3 pl-3">
            {insights.map((insight, index) => (
              <li
                key={index}
                className="flex items-start gap-3 p-3 bg-yellow-500/10 rounded-lg hover:bg-yellow-500/20 transition-colors min-h-[56px]"
              >
                <span className="text-yellow-400 mt-0.5 flex-shrink-0 text-lg">💡</span>
                <span className="text-gray-300 text-sm hover:text-yellow-100 transition-colors">{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* References */}
      {references && references.length > 0 && (
        <div className="card fade-in group border-l-4 border-green-500/50">
          <div className="flex items-start gap-3 mb-4">
            <div className="flex-shrink-0 p-2 bg-green-500/20 rounded-lg group-hover:bg-green-500/30 transition-colors">
              <LinkIcon className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-green-300">References</h3>
              <div className="text-xs text-gray-400 mt-0.5">{references.length} sources</div>
            </div>
          </div>
          <ul className="space-y-2 pl-3">
            {references.map((ref, index) => (
              <li key={index}>
                <a
                  href={ref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-400 hover:text-green-300 text-sm break-all transition-colors flex items-center gap-2 group/link p-2 rounded hover:bg-green-500/10"
                >
                  <span className="group-hover/link:translate-x-1 transition-transform flex-shrink-0">→</span>
                  <span className="truncate">{ref}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Web Pages */}
      {entry.web_pages && entry.web_pages.length > 0 && (
        <div className="card fade-in">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            Visited Pages
          </h3>
          <div className="space-y-3">
            {entry.web_pages.map((page, index) => (
              <div key={index} className="bg-gradient-to-r from-white/5 to-white/0 border border-white/10 rounded-lg p-3 hover:bg-white/10 hover:border-white/20 transition-all group">
                <a
                  href={page.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-400 hover:text-primary-300 font-medium mb-2 block group-hover:underline transition-colors line-clamp-2"
                  title={page.title || page.url}
                >
                  {page.title || page.url}
                </a>
                <p className="text-xs text-gray-500 mb-2 break-all line-clamp-1 hover:line-clamp-none" title={page.url}>{page.url}</p>
                {page.content && (
                  <p className="text-sm text-gray-400 line-clamp-2 group-hover:line-clamp-3 transition-all">
                    {page.content.substring(0, 200)}...
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}