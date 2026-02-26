import { Injectable } from '@nestjs/common';
import { CohereClient } from 'cohere-ai';
import { ConfigService } from '@nestjs/config';

export interface ChecklistItem {
  category: 'accessibility' | 'security';
  severity: 'high' | 'medium' | 'low';
  issue: string;
  recommendation: string;
  lineReference?: string;
}

export interface ScanResult {
  summary: string;
  totalIssues: number;
  accessibilityIssues: number;
  securityIssues: number;
  checklist: ChecklistItem[];
}

@Injectable()
export class CohereService {
  private cohere: CohereClient;

  constructor(private configService: ConfigService) {
    this.cohere = new CohereClient({
      token: this.configService.get<string>('COHERE_API_KEY'),
    });
  }

  async analyzeCode(code: string, language: string): Promise<ScanResult> {
    try {
      const prompt = `You are a code security and accessibility expert. Analyze the following ${language} code and identify issues.

CODE TO ANALYZE:
\`\`\`${language}
${code}
\`\`\`

Perform a comprehensive security and accessibility audit. Look for:

SECURITY ISSUES:
- XSS vulnerabilities (unescaped user input, innerHTML usage)
- Missing input validation
- Insecure data handling
- Missing authentication/authorization
- Exposed sensitive data
- Insecure dependencies or imports
- Missing CSRF protection
- SQL injection vulnerabilities
- Unsafe eval() or Function() usage

ACCESSIBILITY ISSUES:
- Missing alt text on images
- Missing ARIA labels
- Poor color contrast
- Missing semantic HTML
- Keyboard navigation issues
- Missing form labels
- Improper heading hierarchy
- Missing focus indicators
- Non-accessible interactive elements

Return a JSON response in this EXACT format:
{
  "summary": "Brief 1-2 sentence overview of findings",
  "checklist": [
    {
      "category": "security" or "accessibility",
      "severity": "high" or "medium" or "low",
      "issue": "Clear description of the issue",
      "recommendation": "Specific fix or improvement",
      "lineReference": "Optional: specific code line or element"
    }
  ]
}

Rules:
- Find at least 3 issues
- Be specific and actionable
- Prioritize by severity
- Include line references when possible
- Return ONLY valid JSON, no other text`;

      const response = await this.cohere.chat({
        model: this.configService.get<string>('COHERE_MODEL', 'command-r-03-2025'),
        message: prompt,
        temperature: 0.3,
      });

      const responseText = response.text;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      const jsonText = jsonMatch ? jsonMatch[0] : '{}';
      const parsed = JSON.parse(jsonText);

      const checklist: ChecklistItem[] = Array.isArray(parsed.checklist) 
        ? parsed.checklist.map((item: any) => ({
            category: ['accessibility', 'security'].includes(item.category) 
              ? item.category 
              : 'security',
            severity: ['high', 'medium', 'low'].includes(item.severity) 
              ? item.severity 
              : 'medium',
            issue: item.issue || 'Issue detected',
            recommendation: item.recommendation || 'Review and fix',
            lineReference: item.lineReference || undefined,
          }))
        : [];

      const accessibilityIssues = checklist.filter(item => item.category === 'accessibility').length;
      const securityIssues = checklist.filter(item => item.category === 'security').length;

      return {
        summary: parsed.summary || 'Code analysis completed',
        totalIssues: checklist.length,
        accessibilityIssues,
        securityIssues,
        checklist,
      };

    } catch (error) {
      console.error('Cohere API error:', error);
      throw new Error('Failed to analyze code. Please check your API key and try again.');
    }
  }
}
