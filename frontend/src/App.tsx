import React, { useState } from 'react';
import {
  Container,
  Box,
  AppBar,
  Toolbar,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  List,
  Stack,
  Tabs,
  Tab,
  Fade,
  Grow,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Accessibility as AccessibilityIcon,
  BugReport as BugIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Code as CodeIcon,
} from '@mui/icons-material';
import axios from 'axios';

interface ChecklistItem {
  category: 'accessibility' | 'security';
  severity: 'high' | 'medium' | 'low';
  issue: string;
  recommendation: string;
  lineReference?: string;
}

interface ScanResult {
  summary: string;
  totalIssues: number;
  accessibilityIssues: number;
  securityIssues: number;
  checklist: ChecklistItem[];
}

const App: React.FC = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('html');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tabValue, setTabValue] = useState(0);

  const sampleCode = {
    html: `<!DOCTYPE html>
<html>
<head>
  <title>Sample Page</title>
</head>
<body>
  <img src="photo.jpg">
  <div onclick="handleClick()">Click me</div>
  <input type="text" id="userInput">
  <button>Submit</button>
  <script>
    function handleClick() {
      var input = document.getElementById('userInput').value;
      document.getElementById('output').innerHTML = input;
    }
  </script>
</body>
</html>`,
    css: `/* Sample CSS */
.button {
  color: #ccc;
  background: #ddd;
}

.text {
  font-size: 8px;
}

input:focus {
  outline: none;
}`,
    javascript: `// Sample JavaScript
function login(username, password) {
  localStorage.setItem('token', password);
  eval(username);
  document.write(password);
}

function handleUserInput() {
  var input = document.getElementById('userInput').value;
  document.getElementById('output').innerHTML = input;
}

const apiKey = 'sk-1234567890abcdef';`
  };

  const handleLoadSample = () => {
    const sample = sampleCode[language as keyof typeof sampleCode] || sampleCode.html;
    setCode(sample);
    setResult(null);
    setError('');
  };

  const handleScan = async () => {
    if (!code.trim()) {
      setError('Please enter some code to scan');
      return;
    }

    setError('');
    setResult(null);
    setLoading(true);

    try {
      const response = await axios.post('/api/scanner/scan', {
        code,
        language
      });

      setResult(response.data.result);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to scan code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <ErrorIcon color="error" />;
      case 'medium': return <WarningIcon color="warning" />;
      case 'low': return <BugIcon color="info" />;
      default: return <BugIcon />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const filteredChecklist =
    result?.checklist.filter((item) => {
      if (tabValue === 0) return true;
      if (tabValue === 1) return item.category === 'security';
      if (tabValue === 2) return item.category === 'accessibility';
      return false;
    }) ?? [];

  return (
    <Box
      className="app-layout"
      sx={{
        flexGrow: 1,
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)',
        transition: 'background 0.4s ease',
      }}
    >
      <AppBar
        position="static"
        sx={{
          color: 'text.primary',
          transition: 'box-shadow 0.3s ease',
        }}
      >
        <Toolbar sx={{ py: 1.5, px: { xs: 2, sm: 3 } }}>
          <CodeIcon sx={{ mr: 2, color: 'primary.main', fontSize: 28, transition: 'transform 0.25s ease' }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, letterSpacing: '-0.02em', fontWeight: 700 }}>
            Code Security & Accessibility Scanner
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Powered by Cohere AI
          </Typography>
        </Toolbar>
      </AppBar>

      <Container
        maxWidth="xl"
        className="app-content"
        sx={{
          mt: 4,
          mb: 2,
          px: { xs: 2, sm: 3 },
          transition: 'padding 0.3s ease',
        }}
      >
        <Grid container spacing={4}>
          <Grid item xs={12} md={6} sx={{ transition: 'transform 0.3s ease' }}>
            <Paper sx={{ p: { xs: 2.5, sm: 3.5 }, height: '100%', borderRadius: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" color="text.primary">
                  Code Input
                </Typography>
                <Button
                  size="small"
                  onClick={handleLoadSample}
                  variant="outlined"
                  sx={{
                    borderColor: 'divider',
                    color: 'text.primary',
                    borderRadius: 2,
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                  }}
                >
                  Load Sample
                </Button>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                Paste your HTML, CSS, or JavaScript code to scan for security vulnerabilities and accessibility issues.
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

              <FormControl
                fullWidth
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'rgba(248,250,252,0.9)',
                    borderRadius: 2.5,
                    transition: 'border-color 0.2s ease, background-color 0.2s ease',
                    '& fieldset': { borderColor: 'divider' },
                    '&:hover fieldset': { borderColor: 'primary.light' },
                  },
                }}
              >
                <InputLabel>Language</InputLabel>
                <Select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  label="Language"
                >
                  <MenuItem value="html">HTML</MenuItem>
                  <MenuItem value="css">CSS</MenuItem>
                  <MenuItem value="javascript">JavaScript</MenuItem>
                  <MenuItem value="jsx">JSX/React</MenuItem>
                  <MenuItem value="mixed">Mixed/Multiple</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                multiline
                rows={18}
                placeholder="Paste your code here..."
                value={code}
                onChange={(e) => setCode(e.target.value)}
                variant="outlined"
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'rgba(248,250,252,0.9)',
                    borderRadius: 2.5,
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                    '& fieldset': { borderColor: 'divider' },
                    '&:hover fieldset': { borderColor: 'primary.light' },
                    '&.Mui-focused fieldset': { borderWidth: 2 },
                  },
                  '& textarea': {
                    fontFamily: '"SF Mono", "Consolas", "Monaco", monospace',
                    fontSize: '0.875rem',
                    lineHeight: 1.6,
                  },
                }}
              />

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleScan}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SecurityIcon />}
                sx={{ py: 1.5, fontSize: '1rem', borderRadius: 2.5 }}
              >
                {loading ? 'Scanning...' : 'Scan Code'}
              </Button>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6} sx={{ transition: 'transform 0.3s ease' }}>
            <Paper sx={{ p: { xs: 2.5, sm: 3.5 }, minHeight: '700px', borderRadius: 3, overflow: 'hidden' }}>
              <Typography variant="h5" gutterBottom color="text.primary">
                Scan Results
              </Typography>

              {!result && !loading && (
                <Fade in timeout={400}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 500,
                      flexDirection: 'column',
                      gap: 2.5,
                      color: 'text.secondary',
                      border: '1px dashed',
                      borderColor: 'divider',
                      borderRadius: 3,
                      bgcolor: 'rgba(248,250,252,0.6)',
                      mx: 0.5,
                      transition: 'border-color 0.3s ease, background-color 0.3s ease',
                    }}
                  >
                    <SecurityIcon sx={{ fontSize: 72, opacity: 0.4, color: 'primary.main', transition: 'opacity 0.3s ease' }} />
                    <Typography variant="body1" textAlign="center" sx={{ maxWidth: 320, lineHeight: 1.6 }}>
                      Enter your code and click &quot;Scan Code&quot; to identify security vulnerabilities and accessibility issues.
                    </Typography>
                  </Box>
                </Fade>
              )}

              {loading && (
                <Fade in timeout={300}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 500,
                      gap: 2.5,
                      border: '1px dashed',
                      borderColor: 'divider',
                      borderRadius: 3,
                      bgcolor: 'rgba(248,250,252,0.6)',
                      mx: 0.5,
                    }}
                  >
                    <CircularProgress size={56} sx={{ color: 'primary.main' }} thickness={4} />
                    <Typography variant="body1" color="text.secondary" fontWeight={500}>
                      Analyzing your code with AI...
                    </Typography>
                  </Box>
                </Fade>
              )}

              {result && (
                <Fade in timeout={400}>
                  <Box sx={{ overflowY: 'auto', scrollBehavior: 'smooth' }}>
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                      { value: result.totalIssues, label: 'Total Issues', color: 'primary' as const },
                      { value: result.securityIssues, label: 'Security', color: 'error' as const },
                      { value: result.accessibilityIssues, label: 'Accessibility', color: 'info' as const },
                    ].map((stat) => (
                      <Grid item xs={4} key={stat.label}>
                        <Grow in timeout={400} style={{ transformOrigin: 'center bottom' }}>
                          <Card variant="outlined" sx={{ bgcolor: 'rgba(248,250,252,0.8)', height: '100%' }}>
                            <CardContent sx={{ textAlign: 'center', py: 2.5 }}>
                              <Typography variant="h4" color={stat.color} sx={{ fontWeight: 700 }}>
                                {stat.value}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontWeight: 500 }}>
                                {stat.label}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Grow>
                      </Grid>
                    ))}
                  </Grid>

                  <Alert
                    severity="info"
                    sx={{
                      mb: 3,
                      border: '1px solid',
                      borderColor: 'info.light',
                      bgcolor: 'rgba(44, 82, 130, 0.06)',
                      '& .MuiAlert-icon': { color: 'info.main' },
                    }}
                  >
                    {result.summary}
                  </Alert>

                  <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                    <Tabs
                      value={tabValue}
                      onChange={(e, v) => setTabValue(v)}
                      sx={{
                        '& .MuiTab-root': { fontWeight: 600, textTransform: 'none' },
                        '& .Mui-selected': { color: 'primary.main' },
                        '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' },
                      }}
                    >
                      <Tab label={`All (${result.totalIssues})`} />
                      <Tab 
                        icon={<SecurityIcon />} 
                        iconPosition="start"
                        label={`Security (${result.securityIssues})`} 
                      />
                      <Tab 
                        icon={<AccessibilityIcon />}
                        iconPosition="start"
                        label={`Accessibility (${result.accessibilityIssues})`} 
                      />
                    </Tabs>
                  </Box>

                  <Typography variant="h6" gutterBottom sx={{ mt: 3 }} color="text.primary">
                    Issue Checklist
                  </Typography>
                  <Divider sx={{ mb: 2 }} />

                  {filteredChecklist.length > 0 ? (
                    <List disablePadding>
                      {filteredChecklist.map((item, index) => (
                        <Grow
                          key={index}
                          in
                          timeout={400}
                          style={{ transformOrigin: 'center top', transitionDelay: `${Math.min(index * 50, 300)}ms` }}
                        >
                          <Card variant="outlined" sx={{ mb: 2, bgcolor: 'rgba(248,250,252,0.6)' }}>
                            <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                              <Box>{getSeverityIcon(item.severity)}</Box>
                              <Box sx={{ flexGrow: 1 }}>
                                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                                  <Chip 
                                    label={item.category.toUpperCase()} 
                                    size="small"
                                    color={item.category === 'security' ? 'error' : 'info'}
                                    icon={item.category === 'security' ? <SecurityIcon /> : <AccessibilityIcon />}
                                  />
                                  <Chip 
                                    label={item.severity.toUpperCase()} 
                                    size="small"
                                    color={getSeverityColor(item.severity) as any}
                                  />
                                  {item.lineReference && (
                                    <Chip 
                                      label={item.lineReference} 
                                      size="small"
                                      variant="outlined"
                                    />
                                  )}
                                </Stack>
                                
                                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                  {item.issue}
                                </Typography>
                                
                                <Typography variant="body2" color="text.secondary" paragraph>
                                  <strong>Recommendation:</strong> {item.recommendation}
                                </Typography>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                        </Grow>
                      ))}
                    </List>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 4 }}>
                      No issues found in this category
                    </Typography>
                  )}
                  </Box>
                </Fade>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default App;
