import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Send,
  Edit,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  FileText,
  BarChart,
  Download,
  Clock,
  Shield,
  DollarSign,
  Calendar,
  User,
  Phone,
  Mail,
  CreditCard
} from 'lucide-react'
import { cn } from '@/lib/utils'

// TypeScript interfaces based on ACTUAL test response data

// Dispute Intake Agent Response
interface IntakeAdditionalDetails {
  prior_contact_with_merchant: boolean
  merchant_response: string
  supporting_documentation: string
  urgency_level: string
}

interface IntakeResult {
  transaction_date: string
  amount: number
  merchant: string
  dispute_reason: string
  customer_statement: string
  case_summary: string
  additional_details: IntakeAdditionalDetails
}

interface IntakeResponse {
  status: string
  result: IntakeResult
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// Transaction Analyzer Response
interface TransactionDetails {
  transaction_id: string
  date: string
  amount: number
  merchant: string
  merchant_category: string
  payment_method: string
  status: string
}

interface AccountStatus {
  account_id: string
  account_standing: string
  credit_limit: number
  current_balance: number
  payment_history_score: string
}

interface PriorDispute {
  dispute_id: string
  date: string
  amount: number
  outcome: string
}

interface TransactionAnalyzerResult {
  transaction_found: boolean
  transaction_details: TransactionDetails
  account_status: AccountStatus
  prior_disputes: PriorDispute[]
}

// SOP Compliance Response
interface EvaluationDetails {
  within_time_window: boolean
  documentation_adequate: boolean
  escalation_flags: string[]
  confidence_level: string
}

interface SOPComplianceResult {
  applicable_policy: string
  meets_criteria: boolean
  recommendation: string
  policy_excerpt: string
  evaluation_details: EvaluationDetails
}

// Manager Response
interface TransactionData {
  transaction_found: boolean
  transaction_verified: boolean
  amount_matches: boolean
  merchant_matches: boolean
}

interface PolicyFindings {
  applicable_policy: string
  meets_criteria: boolean
  policy_recommendation: string
  compliance_notes: string
}

interface ManagerResult {
  decision: string
  confidence_score: number
  reasoning: string
  transaction_data: TransactionData
  policy_findings: PolicyFindings
  next_steps: string[]
  case_summary: string
}

// Resolution Communication Response
interface Timeline {
  resolution_date: string
  credit_posting_date: string
  appeal_deadline: string | null
}

interface SupportingEvidence {
  transaction_verification: string
  policy_basis: string
  key_factors: string[]
}

interface ContactInformation {
  support_email: string
  support_phone: string
  case_reference: string
}

interface ResolutionResult {
  decision_summary: string
  explanation: string
  next_steps: string[]
  timeline: Timeline
  supporting_evidence: SupportingEvidence
  customer_actions_required: string[]
  contact_information: ContactInformation
}

// Chat message type
interface ChatMessage {
  role: 'user' | 'agent'
  content: string
  timestamp: Date
}

// Screen types
type Screen = 'portal' | 'summary' | 'analysis' | 'delivery' | 'customer'

// Agent IDs
const AGENT_IDS = {
  INTAKE: '6960e3e65e0239738a8378c5',
  TRANSACTION: '6960e38e5e0239738a8378a8',
  SOP: '6960e3a85e0239738a8378b1',
  MANAGER: '6960e3c2c57d451439d4a911',
  RESOLUTION: '6960e3fc5e0239738a8378ca'
}

export default function Home() {
  // Screen state
  const [currentScreen, setCurrentScreen] = useState<Screen>('portal')

  // Portal screen state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [intakeResponse, setIntakeResponse] = useState<IntakeResult | null>(null)

  // Case summary state
  const [editableCase, setEditableCase] = useState<IntakeResult | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  // Analysis state
  const [transactionData, setTransactionData] = useState<TransactionAnalyzerResult | null>(null)
  const [sopData, setSOPData] = useState<SOPComplianceResult | null>(null)
  const [managerDecision, setManagerDecision] = useState<ManagerResult | null>(null)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // Resolution state
  const [resolutionData, setResolutionData] = useState<ResolutionResult | null>(null)
  const [selectedTone, setSelectedTone] = useState<'professional' | 'empathetic' | 'concise'>('professional')
  const [customMessage, setCustomMessage] = useState('')

  // Evidence collapse state
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false)

  // API call helper
  const callAgent = async (agentId: string, message: string) => {
    const response = await fetch(`https://agent-prod.studio.lyzr.ai/v2/agent/${agentId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'user_123',
        session_id: `session_${Date.now()}`,
        message: message
      })
    })

    if (!response.ok) {
      throw new Error(`API call failed: ${response.statusText}`)
    }

    return await response.json()
  }

  // Handler: Start dispute conversation
  const handleStartDispute = async () => {
    const welcomeMessage: ChatMessage = {
      role: 'agent',
      content: 'Hello! I\'m here to help you with your dispute. Please tell me about the transaction you\'d like to dispute. Include the merchant name, amount, and date if you know them.',
      timestamp: new Date()
    }
    setChatMessages([welcomeMessage])
  }

  // Handler: Send chat message
  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    // Add user message
    const userMessage: ChatMessage = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    }
    setChatMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsTyping(true)

    try {
      // Call Dispute Intake Agent
      const response = await callAgent(AGENT_IDS.INTAKE, inputMessage)

      if (response.status === 'success' && response.result) {
        // Store the intake response
        setIntakeResponse(response.result)
        setEditableCase(response.result)

        // Add agent response to chat
        const agentMessage: ChatMessage = {
          role: 'agent',
          content: response.result.case_summary || 'I\'ve recorded your dispute information.',
          timestamp: new Date()
        }
        setChatMessages(prev => [...prev, agentMessage])
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: 'agent',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date()
      }
      setChatMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  // Handler: Submit for analysis (from portal)
  const handleSubmitFromPortal = () => {
    setCurrentScreen('summary')
  }

  // Handler: Submit for analysis (from summary)
  const handleSubmitForAnalysis = async () => {
    if (!editableCase) return

    setCurrentScreen('analysis')
    setIsAnalyzing(true)
    setAnalysisProgress(0)

    try {
      // Step 1: Transaction Analyzer
      setAnalysisProgress(20)
      const transactionMessage = `Verify transaction: $${editableCase.amount} charge at ${editableCase.merchant} on ${editableCase.transaction_date}.`
      const transactionResponse = await callAgent(AGENT_IDS.TRANSACTION, transactionMessage)
      if (transactionResponse.status === 'success') {
        setTransactionData(transactionResponse.result)
      }

      // Step 2: SOP Compliance
      setAnalysisProgress(50)
      const sopMessage = `Evaluate dispute: ${editableCase.dispute_reason} $${editableCase.amount} charge, merchant is ${editableCase.merchant}. Check SOP policies and determine eligibility.`
      const sopResponse = await callAgent(AGENT_IDS.SOP, sopMessage)
      if (sopResponse.status === 'success') {
        setSOPData(sopResponse.result)
      }

      // Step 3: Manager Decision
      setAnalysisProgress(80)
      const managerMessage = `Analyze dispute case: Customer disputes $${editableCase.amount} ${editableCase.dispute_reason} from ${editableCase.merchant} on ${editableCase.transaction_date}. ${editableCase.customer_statement}`
      const managerResponse = await callAgent(AGENT_IDS.MANAGER, managerMessage)
      if (managerResponse.status === 'success') {
        setManagerDecision(managerResponse.result)
      }

      setAnalysisProgress(100)
    } catch (error) {
      console.error('Analysis failed:', error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Handler: Deliver decision
  const handleDeliverDecision = async () => {
    if (!managerDecision || !editableCase) return

    setCurrentScreen('delivery')

    try {
      // Call Resolution Communication Agent
      const resolutionMessage = `Create customer communication for: Decision=${managerDecision.decision.toUpperCase()}, Amount=$${editableCase.amount}, Merchant=${editableCase.merchant}, Reason=${editableCase.dispute_reason}. Include next steps and timeline.`
      const resolutionResponse = await callAgent(AGENT_IDS.RESOLUTION, resolutionMessage)

      if (resolutionResponse.status === 'success') {
        setResolutionData(resolutionResponse.result)
      }
    } catch (error) {
      console.error('Failed to generate resolution communication:', error)
    }
  }

  // Handler: Show customer view
  const handleShowCustomerView = () => {
    setCurrentScreen('customer')
  }

  // Handler: Download summary
  const handleDownloadSummary = () => {
    if (!resolutionData || !editableCase) return

    const summary = `
DISPUTE RESOLUTION SUMMARY
${resolutionData.decision_summary}

AMOUNT: $${editableCase.amount}
MERCHANT: ${editableCase.merchant}
DATE: ${editableCase.transaction_date}

EXPLANATION:
${resolutionData.explanation}

NEXT STEPS:
${resolutionData.next_steps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

TIMELINE:
- Resolution Date: ${resolutionData.timeline.resolution_date}
- Credit Posting: ${resolutionData.timeline.credit_posting_date}

CONTACT:
${resolutionData.contact_information.support_phone}
${resolutionData.contact_information.support_email}
Reference: ${resolutionData.contact_information.case_reference}
    `.trim()

    const blob = new Blob([summary], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dispute-summary-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Render functions for each screen
  const renderPortalScreen = () => (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-[#1a365d] text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8" />
            <div>
              <h1 className="text-2xl font-bold">Dispute Portal</h1>
              <p className="text-sm text-gray-300">Submit and track your credit card disputes</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[70%_30%] gap-6">
          {/* Chat Interface */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[#0d9488]" />
                Chat with Dispute Specialist
              </CardTitle>
              <CardDescription>Describe your dispute and we'll help you through the process</CardDescription>
            </CardHeader>
            <CardContent>
              {chatMessages.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">Ready to start your dispute?</p>
                  <Button onClick={handleStartDispute} className="bg-[#0d9488] hover:bg-[#0d9488]/90">
                    <Send className="h-4 w-4 mr-2" />
                    Start Dispute
                  </Button>
                </div>
              ) : (
                <>
                  <ScrollArea className="h-[400px] pr-4">
                    <div className="space-y-4">
                      {chatMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            'flex gap-3',
                            msg.role === 'user' ? 'justify-end' : 'justify-start'
                          )}
                        >
                          {msg.role === 'agent' && (
                            <div className="h-8 w-8 rounded-full bg-[#0d9488] flex items-center justify-center flex-shrink-0">
                              <MessageSquare className="h-4 w-4 text-white" />
                            </div>
                          )}
                          <div
                            className={cn(
                              'rounded-lg px-4 py-2 max-w-[80%]',
                              msg.role === 'user'
                                ? 'bg-[#1a365d] text-white'
                                : 'bg-gray-100 text-gray-900'
                            )}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <p className="text-xs mt-1 opacity-70">
                              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          {msg.role === 'user' && (
                            <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
                              <User className="h-4 w-4 text-gray-600" />
                            </div>
                          )}
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex gap-3">
                          <div className="h-8 w-8 rounded-full bg-[#0d9488] flex items-center justify-center">
                            <MessageSquare className="h-4 w-4 text-white" />
                          </div>
                          <div className="bg-gray-100 rounded-lg px-4 py-2">
                            <Loader2 className="h-4 w-4 animate-spin text-gray-600" />
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                  <div className="mt-4 flex gap-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type your message..."
                      disabled={isTyping}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={isTyping || !inputMessage.trim()}
                      className="bg-[#0d9488] hover:bg-[#0d9488]/90"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Context Sidebar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#0d9488]" />
                Case Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {intakeResponse ? (
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs text-gray-500">Transaction Date</Label>
                    <p className="font-medium">{intakeResponse.transaction_date}</p>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Amount</Label>
                    <p className="font-medium text-lg">${intakeResponse.amount.toFixed(2)}</p>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Merchant</Label>
                    <p className="font-medium">{intakeResponse.merchant}</p>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Dispute Reason</Label>
                    <Badge variant="outline" className="mt-1">
                      {intakeResponse.dispute_reason.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Case Summary</Label>
                    <p className="text-sm mt-1">{intakeResponse.case_summary}</p>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Urgency</Label>
                    <Badge className={cn(
                      'mt-1',
                      intakeResponse.additional_details.urgency_level === 'high' && 'bg-red-500',
                      intakeResponse.additional_details.urgency_level === 'medium' && 'bg-yellow-500',
                      intakeResponse.additional_details.urgency_level === 'low' && 'bg-green-500'
                    )}>
                      {intakeResponse.additional_details.urgency_level}
                    </Badge>
                  </div>
                  <Button
                    onClick={handleSubmitFromPortal}
                    className="w-full bg-[#0d9488] hover:bg-[#0d9488]/90 mt-4"
                  >
                    Submit for Analysis
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Case details will appear here as you chat</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )

  const renderSummaryScreen = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a365d] text-white px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">Case Summary Review</h1>
          <p className="text-sm text-gray-300">Review and confirm your dispute details</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Dispute Information</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                <Edit className="h-4 w-4 mr-2" />
                {isEditing ? 'Done Editing' : 'Edit Details'}
              </Button>
            </div>
            <CardDescription>Review the information collected about your dispute</CardDescription>
          </CardHeader>
          <CardContent>
            {editableCase && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="transaction_date">Transaction Date</Label>
                    <Input
                      id="transaction_date"
                      type="date"
                      value={editableCase.transaction_date}
                      onChange={(e) => setEditableCase({ ...editableCase, transaction_date: e.target.value })}
                      disabled={!isEditing}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      value={editableCase.amount}
                      onChange={(e) => setEditableCase({ ...editableCase, amount: parseFloat(e.target.value) })}
                      disabled={!isEditing}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="merchant">Merchant Name</Label>
                  <Input
                    id="merchant"
                    value={editableCase.merchant}
                    onChange={(e) => setEditableCase({ ...editableCase, merchant: e.target.value })}
                    disabled={!isEditing}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="dispute_reason">Dispute Reason</Label>
                  <Input
                    id="dispute_reason"
                    value={editableCase.dispute_reason}
                    onChange={(e) => setEditableCase({ ...editableCase, dispute_reason: e.target.value })}
                    disabled={!isEditing}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="customer_statement">Your Statement</Label>
                  <Textarea
                    id="customer_statement"
                    value={editableCase.customer_statement}
                    onChange={(e) => setEditableCase({ ...editableCase, customer_statement: e.target.value })}
                    disabled={!isEditing}
                    rows={4}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="case_summary">Case Summary</Label>
                  <Textarea
                    id="case_summary"
                    value={editableCase.case_summary}
                    onChange={(e) => setEditableCase({ ...editableCase, case_summary: e.target.value })}
                    disabled={!isEditing}
                    rows={3}
                    className="mt-1"
                  />
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Ready to proceed?</AlertTitle>
                  <AlertDescription>
                    Once submitted, this case will be analyzed by our automated system. The analysis typically takes 2-3 minutes.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => setCurrentScreen('portal')}>
              Back to Portal
            </Button>
            <Button onClick={handleSubmitForAnalysis} className="bg-[#0d9488] hover:bg-[#0d9488]/90">
              Submit for Analysis
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )

  const renderAnalysisScreen = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a365d] text-white px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold">Analysis Dashboard</h1>
          <p className="text-sm text-gray-300">Internal view - Automated analysis in progress</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Progress Bar */}
        {isAnalyzing && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Loader2 className="h-5 w-5 animate-spin text-[#0d9488]" />
                <div className="flex-1">
                  <p className="text-sm font-medium mb-2">Analyzing dispute...</p>
                  <Progress value={analysisProgress} className="h-2" />
                </div>
                <span className="text-sm text-gray-500">{analysisProgress}%</span>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Case Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5 text-[#0d9488]" />
                Case Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {editableCase && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs text-gray-500">Amount</Label>
                    <p className="text-2xl font-bold text-[#1a365d]">${editableCase.amount.toFixed(2)}</p>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Merchant</Label>
                    <p className="font-medium">{editableCase.merchant}</p>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Date</Label>
                    <p className="font-medium">{editableCase.transaction_date}</p>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Reason</Label>
                    <Badge variant="outline" className="mt-1">
                      {editableCase.dispute_reason.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-gray-500">Customer Statement</Label>
                    <p className="text-sm mt-1 text-gray-700">{editableCase.customer_statement}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Analysis Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart className="h-5 w-5 text-[#0d9488]" />
                Analysis Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Transaction Data */}
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Transaction Verification</span>
                    {transactionData ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-yellow-500" />
                    )}
                  </div>
                  {transactionData && (
                    <div className="text-xs space-y-1 text-gray-600">
                      <p>Transaction ID: {transactionData.transaction_details.transaction_id}</p>
                      <p>Status: {transactionData.transaction_details.status}</p>
                      <p>Category: {transactionData.transaction_details.merchant_category}</p>
                      <p>Account Standing: {transactionData.account_status.account_standing}</p>
                    </div>
                  )}
                </div>

                {/* SOP Compliance */}
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">SOP Compliance</span>
                    {sopData ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-yellow-500" />
                    )}
                  </div>
                  {sopData && (
                    <div className="text-xs space-y-1 text-gray-600">
                      <p>Policy: {sopData.applicable_policy.replace(/_/g, ' ')}</p>
                      <p>Meets Criteria: {sopData.meets_criteria ? 'Yes' : 'No'}</p>
                      <p>Recommendation: {sopData.recommendation}</p>
                      <p className="italic">"{sopData.policy_excerpt}"</p>
                    </div>
                  )}
                </div>

                {/* Manager Decision */}
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Final Decision</span>
                    {managerDecision ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-yellow-500" />
                    )}
                  </div>
                  {managerDecision && (
                    <div className="text-xs space-y-1">
                      <Badge className={cn(
                        'mb-2',
                        managerDecision.decision === 'approved' && 'bg-green-500',
                        managerDecision.decision === 'rejected' && 'bg-red-500'
                      )}>
                        {managerDecision.decision.toUpperCase()}
                      </Badge>
                      <p className="text-gray-600">Confidence: {(managerDecision.confidence_score * 100).toFixed(0)}%</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Decision Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="h-5 w-5 text-[#0d9488]" />
                Decision Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              {managerDecision ? (
                <div className="space-y-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    {managerDecision.decision === 'approved' ? (
                      <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                    ) : (
                      <XCircle className="h-12 w-12 text-red-500 mx-auto mb-2" />
                    )}
                    <Badge className={cn(
                      'text-lg px-4 py-1',
                      managerDecision.decision === 'approved' && 'bg-green-500',
                      managerDecision.decision === 'rejected' && 'bg-red-500'
                    )}>
                      {managerDecision.decision.toUpperCase()}
                    </Badge>
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500">Confidence Score</Label>
                    <div className="mt-2">
                      <Progress value={managerDecision.confidence_score * 100} className="h-3" />
                      <p className="text-sm text-right mt-1">{(managerDecision.confidence_score * 100).toFixed(0)}%</p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <Label className="text-xs text-gray-500">Reasoning</Label>
                    <p className="text-sm mt-1 text-gray-700">{managerDecision.reasoning}</p>
                  </div>

                  <Separator />

                  <div>
                    <Label className="text-xs text-gray-500">Next Steps</Label>
                    <ul className="mt-1 space-y-1">
                      {managerDecision.next_steps.map((step, idx) => (
                        <li key={idx} className="text-sm flex gap-2">
                          <span className="text-[#0d9488]">•</span>
                          <span className="text-gray-700">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    onClick={handleDeliverDecision}
                    className="w-full bg-[#0d9488] hover:bg-[#0d9488]/90"
                  >
                    Deliver Decision
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-12 w-12 text-gray-300 mx-auto mb-2 animate-spin" />
                  <p className="text-sm text-gray-500">Awaiting analysis results...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Transaction Data Table */}
        {transactionData && transactionData.prior_disputes.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Prior Dispute History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dispute ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Outcome</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactionData.prior_disputes.map((dispute) => (
                    <TableRow key={dispute.dispute_id}>
                      <TableCell className="font-mono text-sm">{dispute.dispute_id}</TableCell>
                      <TableCell>{dispute.date}</TableCell>
                      <TableCell>${dispute.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={dispute.outcome === 'approved' ? 'default' : 'destructive'}>
                          {dispute.outcome}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )

  const renderDeliveryScreen = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a365d] text-white px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">Decision Delivery</h1>
          <p className="text-sm text-gray-300">Preview and customize customer communication</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="space-y-6">
          {/* Tone Selector */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Communication Style</CardTitle>
              <CardDescription>Choose the tone for customer communication</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={selectedTone} onValueChange={(v) => setSelectedTone(v as typeof selectedTone)}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="professional">Professional</TabsTrigger>
                  <TabsTrigger value="empathetic">Empathetic</TabsTrigger>
                  <TabsTrigger value="concise">Concise</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Message Preview</CardTitle>
              <CardDescription>Review the message that will be sent to the customer</CardDescription>
            </CardHeader>
            <CardContent>
              {resolutionData ? (
                <div className="space-y-4">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-xl font-bold text-[#1a365d] mb-4">
                      {resolutionData.decision_summary}
                    </h3>

                    <div className="space-y-4 text-gray-700">
                      <p>{resolutionData.explanation}</p>

                      <div>
                        <h4 className="font-semibold mb-2">Next Steps:</h4>
                        <ul className="space-y-1">
                          {resolutionData.next_steps.map((step, idx) => (
                            <li key={idx} className="flex gap-2">
                              <span className="text-[#0d9488]">•</span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold mb-2">Timeline:</h4>
                        <div className="space-y-1 text-sm">
                          <p>Resolution Date: {resolutionData.timeline.resolution_date}</p>
                          <p>Credit Posting: {resolutionData.timeline.credit_posting_date}</p>
                        </div>
                      </div>

                      <div className="border-t pt-4 text-sm">
                        <h4 className="font-semibold mb-2">Contact Information:</h4>
                        <p>Phone: {resolutionData.contact_information.support_phone}</p>
                        <p>Email: {resolutionData.contact_information.support_email}</p>
                        <p>Reference: {resolutionData.contact_information.case_reference}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="custom_message">Add Custom Message (Optional)</Label>
                    <Textarea
                      id="custom_message"
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      placeholder="Add any additional notes or instructions..."
                      rows={3}
                      className="mt-1"
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-12 w-12 text-gray-300 mx-auto mb-2 animate-spin" />
                  <p className="text-sm text-gray-500">Generating customer communication...</p>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentScreen('analysis')}>
                Back to Analysis
              </Button>
              <div className="flex gap-2">
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Response
                </Button>
                <Button onClick={handleShowCustomerView} className="bg-[#0d9488] hover:bg-[#0d9488]/90">
                  Deliver Decision
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )

  const renderCustomerScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-[#1a365d] text-white px-6 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <Shield className="h-10 w-10" />
            <div>
              <h1 className="text-3xl font-bold">Your Dispute Resolution</h1>
              <p className="text-sm text-gray-300 mt-1">Case Reference: {resolutionData?.contact_information.case_reference}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {resolutionData && managerDecision && editableCase && (
          <div className="space-y-6">
            {/* Decision Header */}
            <Card className="border-2 border-[#0d9488]">
              <CardContent className="pt-6">
                <div className="text-center">
                  {managerDecision.decision === 'approved' ? (
                    <>
                      <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                      <h2 className="text-3xl font-bold text-green-700 mb-2">Dispute Approved</h2>
                      <p className="text-lg text-gray-700">Your dispute has been reviewed and approved</p>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                      <h2 className="text-3xl font-bold text-red-700 mb-2">Dispute Not Approved</h2>
                      <p className="text-lg text-gray-700">After review, we were unable to approve your dispute</p>
                    </>
                  )}

                  <div className="mt-6 p-4 bg-gray-50 rounded-lg inline-block">
                    <div className="flex items-center gap-8">
                      <div>
                        <Label className="text-xs text-gray-500">Amount</Label>
                        <p className="text-2xl font-bold text-[#1a365d]">${editableCase.amount.toFixed(2)}</p>
                      </div>
                      <Separator orientation="vertical" className="h-12" />
                      <div>
                        <Label className="text-xs text-gray-500">Merchant</Label>
                        <p className="font-medium">{editableCase.merchant}</p>
                      </div>
                      <Separator orientation="vertical" className="h-12" />
                      <div>
                        <Label className="text-xs text-gray-500">Date</Label>
                        <p className="font-medium">{editableCase.transaction_date}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Explanation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#0d9488]" />
                  What This Means
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">{resolutionData.explanation}</p>
              </CardContent>
            </Card>

            {/* Evidence (Collapsible) */}
            <Collapsible open={isEvidenceOpen} onOpenChange={setIsEvidenceOpen}>
              <Card>
                <CardHeader>
                  <CollapsibleTrigger className="w-full">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-[#0d9488]" />
                        Supporting Evidence
                      </CardTitle>
                      {isEvidenceOpen ? (
                        <ChevronUp className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                </CardHeader>
                <CollapsibleContent>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-semibold">Transaction Verification</Label>
                        <p className="text-sm text-gray-700 mt-1">{resolutionData.supporting_evidence.transaction_verification}</p>
                      </div>
                      <Separator />
                      <div>
                        <Label className="text-sm font-semibold">Policy Basis</Label>
                        <p className="text-sm text-gray-700 mt-1">{resolutionData.supporting_evidence.policy_basis}</p>
                      </div>
                      <Separator />
                      <div>
                        <Label className="text-sm font-semibold">Key Factors</Label>
                        <ul className="mt-2 space-y-1">
                          {resolutionData.supporting_evidence.key_factors.map((factor, idx) => (
                            <li key={idx} className="text-sm flex gap-2">
                              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                              <span className="text-gray-700">{factor}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Next Steps */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-[#0d9488]" />
                  What Happens Next
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold mb-2 block">Your Action Items:</Label>
                    <div className="space-y-2">
                      {resolutionData.customer_actions_required.map((action, idx) => (
                        <div key={idx} className="flex gap-3 items-start">
                          <div className="h-6 w-6 rounded-full bg-[#0d9488] text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                            {idx + 1}
                          </div>
                          <p className="text-gray-700 mt-0.5">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-[#0d9488]" />
                        <Label className="text-xs text-gray-500">Resolution Date</Label>
                      </div>
                      <p className="font-medium">{resolutionData.timeline.resolution_date}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="h-4 w-4 text-[#0d9488]" />
                        <Label className="text-xs text-gray-500">Credit Posting</Label>
                      </div>
                      <p className="font-medium">{resolutionData.timeline.credit_posting_date}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-[#0d9488]" />
                  Need Help?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <div>
                      <Label className="text-xs text-gray-500">Phone</Label>
                      <p className="font-medium">{resolutionData.contact_information.support_phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <div>
                      <Label className="text-xs text-gray-500">Email</Label>
                      <p className="font-medium">{resolutionData.contact_information.support_email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-gray-400" />
                    <div>
                      <Label className="text-xs text-gray-500">Case Reference</Label>
                      <p className="font-medium font-mono">{resolutionData.contact_information.case_reference}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-center">
              <Button onClick={handleDownloadSummary} size="lg" className="bg-[#0d9488] hover:bg-[#0d9488]/90">
                <Download className="h-5 w-5 mr-2" />
                Download Summary
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  // Main render
  return (
    <div className="min-h-screen">
      {currentScreen === 'portal' && renderPortalScreen()}
      {currentScreen === 'summary' && renderSummaryScreen()}
      {currentScreen === 'analysis' && renderAnalysisScreen()}
      {currentScreen === 'delivery' && renderDeliveryScreen()}
      {currentScreen === 'customer' && renderCustomerScreen()}
    </div>
  )
}
