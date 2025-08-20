import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Textarea } from './components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table';
import { useToast } from './hooks/use-toast';
import { Toaster } from './components/ui/toaster';
import { 
  Users, 
  TestTube, 
  FileText, 
  Activity,
  Plus,
  Search,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Stethoscope
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardStats, setDashboardStats] = useState({});
  const [patients, setPatients] = useState([]);
  const [tests, setTests] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [orders, setOrders] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Dialog states
  const [showPatientDialog, setShowPatientDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [showDoctorDialog, setShowDoctorDialog] = useState(false);
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [showResultDialog, setShowResultDialog] = useState(false);

  // Form states
  const [patientForm, setPatientForm] = useState({
    name: '', age: '', gender: 'male', contact: '', email: '', address: ''
  });
  const [testForm, setTestForm] = useState({
    name: '', code: '', description: '', price: 0, reference_ranges: [], is_parent: false, parent_test_id: ''
  });
  const [doctorForm, setDoctorForm] = useState({
    name: '', specialization: '', contact: '', email: '', registration_number: ''
  });
  const [orderForm, setOrderForm] = useState({
    patient_id: '', doctor_id: '', test_ids: [], notes: ''
  });
  const [resultForm, setResultForm] = useState({
    order_id: '', test_id: '', value: 0, unit: '', remarks: ''
  });

  // New states for hierarchical functionality
  const [testHierarchy, setTestHierarchy] = useState([]);
  const [selectedOrderResults, setSelectedOrderResults] = useState(null);
  const [pendingSubTests, setPendingSubTests] = useState([]);
  const [selectedParentTest, setSelectedParentTest] = useState('');

  // Fetch data functions
  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setDashboardStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await axios.get(`${API}/patients`);
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const fetchTests = async () => {
    try {
      const response = await axios.get(`${API}/tests`);
      setTests(response.data);
      
      // Also fetch hierarchical structure
      const hierarchyResponse = await axios.get(`${API}/tests/hierarchy`);
      setTestHierarchy(hierarchyResponse.data);
    } catch (error) {
      console.error('Error fetching tests:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await axios.get(`${API}/doctors`);
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/orders`);
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchResults = async () => {
    try {
      const response = await axios.get(`${API}/results`);
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  // CRUD operations
  const createPatient = async () => {
    try {
      setLoading(true);
      await axios.post(`${API}/patients`, {
        ...patientForm,
        age: parseInt(patientForm.age)
      });
      toast({ title: "Success", description: "Patient created successfully" });
      setShowPatientDialog(false);
      setPatientForm({ name: '', age: '', gender: 'male', contact: '', email: '', address: '' });
      fetchPatients();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create patient", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const createTest = async () => {
    try {
      setLoading(true);
      await axios.post(`${API}/tests`, {
        ...testForm,
        price: parseFloat(testForm.price)
      });
      toast({ title: "Success", description: "Test created successfully" });
      setShowTestDialog(false);
      setTestForm({ name: '', code: '', description: '', price: 0, reference_ranges: [], is_parent: false, parent_test_id: '' });
      fetchTests();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create test", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const createDoctor = async () => {
    try {
      setLoading(true);
      await axios.post(`${API}/doctors`, doctorForm);
      toast({ title: "Success", description: "Doctor created successfully" });
      setShowDoctorDialog(false);
      setDoctorForm({ name: '', specialization: '', contact: '', email: '', registration_number: '' });
      fetchDoctors();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create doctor", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async () => {
    try {
      setLoading(true);
      await axios.post(`${API}/orders`, orderForm);
      toast({ title: "Success", description: "Order created successfully" });
      setShowOrderDialog(false);
      setOrderForm({ patient_id: '', doctor_id: '', test_ids: [], notes: '' });
      fetchOrders();
      fetchDashboardStats();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create order", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const createResult = async () => {
    try {
      setLoading(true);
      await axios.post(`${API}/results`, {
        ...resultForm,
        value: parseFloat(resultForm.value)
      });
      toast({ title: "Success", description: "Result added successfully" });
      setShowResultDialog(false);
      setResultForm({ order_id: '', test_id: '', value: 0, unit: '', remarks: '' });
      fetchResults();
    } catch (error) {
      toast({ title: "Error", description: "Failed to add result", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
    fetchPatients();
    fetchTests();
    fetchDoctors();
    fetchOrders();
    fetchResults();
  }, []);

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'normal': return 'default';
      case 'high': return 'destructive';
      case 'low': return 'secondary';
      case 'critical': return 'destructive';
      case 'pending': return 'secondary';
      case 'completed': return 'default';
      case 'in_progress': return 'default';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'normal': return <CheckCircle className="h-4 w-4" />;
      case 'high': case 'critical': return <AlertCircle className="h-4 w-4" />;
      case 'low': return <TrendingUp className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-xl min-h-screen border-r border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-500 rounded-lg">
                <TestTube className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">LabFlow</h1>
                <p className="text-sm text-slate-500">Test Result System</p>
              </div>
            </div>
          </div>
          
          <nav className="p-4 space-y-2">
            {[
              { key: 'dashboard', label: 'Dashboard', icon: Activity },
              { key: 'patients', label: 'Patients', icon: Users },
              { key: 'tests', label: 'Test Catalog', icon: TestTube },
              { key: 'doctors', label: 'Doctors', icon: Stethoscope },
              { key: 'orders', label: 'Test Orders', icon: FileText },
              { key: 'results', label: 'Results', icon: TrendingUp }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                  activeTab === key 
                    ? 'bg-red-50 text-red-700 border border-red-200' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            {/* Dashboard */}
            <TabsContent value="dashboard" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
                  <p className="text-slate-600 mt-1">Overview of your laboratory operations</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {[
                  { label: 'Total Patients', value: dashboardStats.total_patients || 0, icon: Users, color: 'blue' },
                  { label: 'Total Orders', value: dashboardStats.total_orders || 0, icon: FileText, color: 'green' },
                  { label: 'Pending Orders', value: dashboardStats.pending_orders || 0, icon: Clock, color: 'orange' },
                  { label: 'Completed Orders', value: dashboardStats.completed_orders || 0, icon: CheckCircle, color: 'emerald' },
                  { label: 'Available Tests', value: dashboardStats.total_tests || 0, icon: TestTube, color: 'purple' }
                ].map(({ label, value, icon: Icon, color }) => (
                  <Card key={label} className="relative overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium text-slate-600">{label}</CardTitle>
                        <Icon className={`h-5 w-5 text-${color}-500`} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-slate-800">{value}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Orders</CardTitle>
                    <CardDescription>Latest test orders in the system</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {orders.slice(0, 5).map((order) => {
                        const patient = patients.find(p => p.id === order.patient_id);
                        return (
                          <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div>
                              <p className="font-medium text-slate-800">{patient?.name || 'Unknown Patient'}</p>
                              <p className="text-sm text-slate-500">{order.test_ids.length} tests ordered</p>
                            </div>
                            <Badge variant={getStatusBadgeVariant(order.status)}>
                              {getStatusIcon(order.status)}
                              <span className="ml-1 capitalize">{order.status.replace('_', ' ')}</span>
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Results</CardTitle>
                    <CardDescription>Latest test results entered</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {results.slice(0, 5).map((result) => {
                        const test = tests.find(t => t.id === result.test_id);
                        return (
                          <div key={result.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div>
                              <p className="font-medium text-slate-800">{test?.name || 'Unknown Test'}</p>
                              <p className="text-sm text-slate-500">{result.value} {result.unit}</p>
                            </div>
                            <Badge variant={getStatusBadgeVariant(result.status)}>
                              {getStatusIcon(result.status)}
                              <span className="ml-1 capitalize">{result.status}</span>
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Patients */}
            <TabsContent value="patients" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Patients</h2>
                  <p className="text-slate-600 mt-1">Manage patient information</p>
                </div>
                <Dialog open={showPatientDialog} onOpenChange={setShowPatientDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-500 hover:bg-red-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Patient
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Patient</DialogTitle>
                      <DialogDescription>Enter patient information below</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          value={patientForm.name}
                          onChange={(e) => setPatientForm({...patientForm, name: e.target.value})}
                          placeholder="Patient full name"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="age">Age</Label>
                          <Input
                            id="age"
                            type="number"
                            value={patientForm.age}
                            onChange={(e) => setPatientForm({...patientForm, age: e.target.value})}
                            placeholder="Age"
                          />
                        </div>
                        <div>
                          <Label htmlFor="gender">Gender</Label>
                          <Select value={patientForm.gender} onValueChange={(value) => setPatientForm({...patientForm, gender: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="contact">Contact</Label>
                        <Input
                          id="contact"
                          value={patientForm.contact}
                          onChange={(e) => setPatientForm({...patientForm, contact: e.target.value})}
                          placeholder="Phone number"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email (Optional)</Label>
                        <Input
                          id="email"
                          type="email"
                          value={patientForm.email}
                          onChange={(e) => setPatientForm({...patientForm, email: e.target.value})}
                          placeholder="Email address"
                        />
                      </div>
                      <div>
                        <Label htmlFor="address">Address (Optional)</Label>
                        <Textarea
                          id="address"
                          value={patientForm.address}
                          onChange={(e) => setPatientForm({...patientForm, address: e.target.value})}
                          placeholder="Patient address"
                        />
                      </div>
                      <Button onClick={createPatient} disabled={loading} className="w-full bg-red-500 hover:bg-red-600">
                        {loading ? 'Creating...' : 'Create Patient'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Age</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {patients.map((patient) => (
                        <TableRow key={patient.id}>
                          <TableCell className="font-medium">{patient.name}</TableCell>
                          <TableCell>{patient.age}</TableCell>
                          <TableCell className="capitalize">{patient.gender}</TableCell>
                          <TableCell>{patient.contact}</TableCell>
                          <TableCell>{patient.email || '-'}</TableCell>
                          <TableCell>{new Date(patient.created_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Add similar TabsContent for other sections */}
            {/* Test Catalog */}
            <TabsContent value="tests" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Test Catalog</h2>
                  <p className="text-slate-600 mt-1">Manage available laboratory tests and sub-tests</p>
                </div>
                <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-500 hover:bg-red-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Test
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>Add New Test</DialogTitle>
                      <DialogDescription>Define a new laboratory test or sub-test</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="test-name">Test Name</Label>
                          <Input
                            id="test-name"
                            value={testForm.name}
                            onChange={(e) => setTestForm({...testForm, name: e.target.value})}
                            placeholder="e.g., Complete Blood Count"
                          />
                        </div>
                        <div>
                          <Label htmlFor="test-code">Test Code</Label>
                          <Input
                            id="test-code"
                            value={testForm.code}
                            onChange={(e) => setTestForm({...testForm, code: e.target.value})}
                            placeholder="e.g., CBC"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="test-price">Price</Label>
                          <Input
                            id="test-price"
                            type="number"
                            step="0.01"
                            value={testForm.price}
                            onChange={(e) => setTestForm({...testForm, price: e.target.value})}
                            placeholder="0.00"
                          />
                        </div>
                        <div className="flex items-center space-x-2 mt-8">
                          <input
                            type="checkbox"
                            id="is-parent"
                            checked={testForm.is_parent}
                            onChange={(e) => setTestForm({...testForm, is_parent: e.target.checked, parent_test_id: e.target.checked ? '' : testForm.parent_test_id})}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="is-parent">This is a parent test (has sub-tests)</Label>
                        </div>
                      </div>

                      {!testForm.is_parent && (
                        <div>
                          <Label htmlFor="parent-test">Parent Test (Optional)</Label>
                          <Select value={testForm.parent_test_id || ''} onValueChange={(value) => setTestForm({...testForm, parent_test_id: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select parent test" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="">No parent (standalone test)</SelectItem>
                              {tests.filter(t => t.is_parent).map((test) => (
                                <SelectItem key={test.id} value={test.id}>
                                  {test.name} ({test.code})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      
                      <div>
                        <Label htmlFor="test-description">Description (Optional)</Label>
                        <Textarea
                          id="test-description"
                          value={testForm.description}
                          onChange={(e) => setTestForm({...testForm, description: e.target.value})}
                          placeholder="Test description"
                        />
                      </div>

                      {/* Reference Ranges Section */}
                      {!testForm.is_parent && (
                        <div className="border rounded-lg p-4 space-y-4">
                          <div className="flex items-center justify-between">
                            <Label className="text-base font-medium">Reference Ranges</Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const newRange = {
                                  min_value: null,
                                  max_value: null,
                                  unit: '',
                                  gender: null,
                                  min_age: null,
                                  max_age: null,
                                  range_name: '',
                                  notes: ''
                                };
                                setTestForm({...testForm, reference_ranges: [...testForm.reference_ranges, newRange]});
                              }}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Range
                            </Button>
                          </div>
                          
                          {testForm.reference_ranges.map((range, index) => (
                            <div key={index} className="border rounded p-3 space-y-3 bg-slate-50">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Range {index + 1}</span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const newRanges = testForm.reference_ranges.filter((_, i) => i !== index);
                                    setTestForm({...testForm, reference_ranges: newRanges});
                                  }}
                                >
                                  ×
                                </Button>
                              </div>
                              
                              <div className="grid grid-cols-4 gap-2">
                                <div>
                                  <Label className="text-xs">Min Value</Label>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    value={range.min_value || ''}
                                    onChange={(e) => {
                                      const newRanges = [...testForm.reference_ranges];
                                      newRanges[index].min_value = e.target.value ? parseFloat(e.target.value) : null;
                                      setTestForm({...testForm, reference_ranges: newRanges});
                                    }}
                                    placeholder="Min"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Max Value</Label>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    value={range.max_value || ''}
                                    onChange={(e) => {
                                      const newRanges = [...testForm.reference_ranges];
                                      newRanges[index].max_value = e.target.value ? parseFloat(e.target.value) : null;
                                      setTestForm({...testForm, reference_ranges: newRanges});
                                    }}
                                    placeholder="Max"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Unit</Label>
                                  <Input
                                    value={range.unit}
                                    onChange={(e) => {
                                      const newRanges = [...testForm.reference_ranges];
                                      newRanges[index].unit = e.target.value;
                                      setTestForm({...testForm, reference_ranges: newRanges});
                                    }}
                                    placeholder="g/dL"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Gender</Label>
                                  <Select
                                    value={range.gender || ''}
                                    onValueChange={(value) => {
                                      const newRanges = [...testForm.reference_ranges];
                                      newRanges[index].gender = value === '' ? null : value;
                                      setTestForm({...testForm, reference_ranges: newRanges});
                                    }}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="">All</SelectItem>
                                      <SelectItem value="male">Male</SelectItem>
                                      <SelectItem value="female">Female</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              
                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <Label className="text-xs">Min Age</Label>
                                  <Input
                                    type="number"
                                    value={range.min_age || ''}
                                    onChange={(e) => {
                                      const newRanges = [...testForm.reference_ranges];
                                      newRanges[index].min_age = e.target.value ? parseInt(e.target.value) : null;
                                      setTestForm({...testForm, reference_ranges: newRanges});
                                    }}
                                    placeholder="0"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Max Age</Label>
                                  <Input
                                    type="number"
                                    value={range.max_age || ''}
                                    onChange={(e) => {
                                      const newRanges = [...testForm.reference_ranges];
                                      newRanges[index].max_age = e.target.value ? parseInt(e.target.value) : null;
                                      setTestForm({...testForm, reference_ranges: newRanges});
                                    }}
                                    placeholder="100"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Range Name</Label>
                                  <Input
                                    value={range.range_name || ''}
                                    onChange={(e) => {
                                      const newRanges = [...testForm.reference_ranges];
                                      newRanges[index].range_name = e.target.value;
                                      setTestForm({...testForm, reference_ranges: newRanges});
                                    }}
                                    placeholder="Adult Male"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <Button onClick={createTest} disabled={loading} className="w-full bg-red-500 hover:bg-red-600">
                        {loading ? 'Creating...' : 'Create Test'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="space-y-4 p-6">
                    {testHierarchy.map((test) => (
                      <div key={test.id} className="border rounded-lg">
                        <div className="p-4 bg-slate-50 border-b">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-lg">{test.name}</h3>
                              <p className="text-sm text-slate-600">
                                Code: {test.code} | Price: ₹{test.price}
                                {test.is_parent && <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">Parent Test</span>}
                              </p>
                            </div>
                          </div>
                          {test.description && (
                            <p className="text-sm text-slate-600 mt-2">{test.description}</p>
                          )}
                        </div>
                        
                        {test.children && test.children.length > 0 && (
                          <div className="p-4">
                            <h4 className="font-medium text-md mb-3">Sub-tests ({test.children.length})</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {test.children.map((subTest) => (
                                <div key={subTest.id} className="border rounded p-3 bg-white">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium">{subTest.name}</span>
                                    <Badge variant="secondary">{subTest.code}</Badge>
                                  </div>
                                  {subTest.reference_ranges && subTest.reference_ranges.length > 0 && (
                                    <div className="text-xs text-slate-600">
                                      <span className="font-medium">Reference Ranges:</span>
                                      <div className="mt-1 space-y-1">
                                        {subTest.reference_ranges.map((range, idx) => (
                                          <div key={idx} className="flex items-center space-x-2">
                                            <span>
                                              {range.min_value !== null && range.max_value !== null 
                                                ? `${range.min_value} - ${range.max_value} ${range.unit}`
                                                : range.min_value !== null 
                                                  ? `> ${range.min_value} ${range.unit}`
                                                  : `< ${range.max_value} ${range.unit}`
                                              }
                                            </span>
                                            {range.range_name && (
                                              <Badge variant="outline" className="text-xs">{range.range_name}</Badge>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {!test.is_parent && test.reference_ranges && test.reference_ranges.length > 0 && (
                          <div className="p-4 border-t bg-gray-50">
                            <h4 className="font-medium text-sm mb-2">Reference Ranges</h4>
                            <div className="space-y-1">
                              {test.reference_ranges.map((range, idx) => (
                                <div key={idx} className="text-xs text-slate-600 flex items-center space-x-2">
                                  <span>
                                    {range.min_value !== null && range.max_value !== null 
                                      ? `${range.min_value} - ${range.max_value} ${range.unit}`
                                      : range.min_value !== null 
                                        ? `> ${range.min_value} ${range.unit}`
                                        : `< ${range.max_value} ${range.unit}`
                                    }
                                  </span>
                                  {range.range_name && (
                                    <Badge variant="outline" className="text-xs">{range.range_name}</Badge>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Doctors */}
            <TabsContent value="doctors" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Doctors</h2>
                  <p className="text-slate-600 mt-1">Manage referring doctors</p>
                </div>
                <Dialog open={showDoctorDialog} onOpenChange={setShowDoctorDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-500 hover:bg-red-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Doctor
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Doctor</DialogTitle>
                      <DialogDescription>Enter referring doctor information</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="doctor-name">Doctor Name</Label>
                        <Input
                          id="doctor-name"
                          value={doctorForm.name}
                          onChange={(e) => setDoctorForm({...doctorForm, name: e.target.value})}
                          placeholder="Dr. John Smith"
                        />
                      </div>
                      <div>
                        <Label htmlFor="specialization">Specialization</Label>
                        <Input
                          id="specialization"
                          value={doctorForm.specialization}
                          onChange={(e) => setDoctorForm({...doctorForm, specialization: e.target.value})}
                          placeholder="General Medicine"
                        />
                      </div>
                      <div>
                        <Label htmlFor="doctor-contact">Contact</Label>
                        <Input
                          id="doctor-contact"
                          value={doctorForm.contact}
                          onChange={(e) => setDoctorForm({...doctorForm, contact: e.target.value})}
                          placeholder="Phone number"
                        />
                      </div>
                      <div>
                        <Label htmlFor="doctor-email">Email (Optional)</Label>
                        <Input
                          id="doctor-email"
                          type="email"
                          value={doctorForm.email}
                          onChange={(e) => setDoctorForm({...doctorForm, email: e.target.value})}
                          placeholder="doctor@hospital.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="registration">Registration Number (Optional)</Label>
                        <Input
                          id="registration"
                          value={doctorForm.registration_number}
                          onChange={(e) => setDoctorForm({...doctorForm, registration_number: e.target.value})}
                          placeholder="Registration number"
                        />
                      </div>
                      <Button onClick={createDoctor} disabled={loading} className="w-full bg-red-500 hover:bg-red-600">
                        {loading ? 'Creating...' : 'Create Doctor'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Specialization</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Registration</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {doctors.map((doctor) => (
                        <TableRow key={doctor.id}>
                          <TableCell className="font-medium">{doctor.name}</TableCell>
                          <TableCell>{doctor.specialization}</TableCell>
                          <TableCell>{doctor.contact}</TableCell>
                          <TableCell>{doctor.email || '-'}</TableCell>
                          <TableCell>{doctor.registration_number || '-'}</TableCell>
                          <TableCell>{new Date(doctor.created_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Test Orders */}
            <TabsContent value="orders" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Test Orders</h2>
                  <p className="text-slate-600 mt-1">Manage test orders for patients</p>
                </div>
                <Dialog open={showOrderDialog} onOpenChange={setShowOrderDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-500 hover:bg-red-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Order
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create New Test Order</DialogTitle>
                      <DialogDescription>Order tests for a patient</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="order-patient">Patient</Label>
                        <Select value={orderForm.patient_id} onValueChange={(value) => setOrderForm({...orderForm, patient_id: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select patient" />
                          </SelectTrigger>
                          <SelectContent>
                            {patients.map((patient) => (
                              <SelectItem key={patient.id} value={patient.id}>
                                {patient.name} (Age: {patient.age}, {patient.gender})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="order-doctor">Referring Doctor</Label>
                        <Select value={orderForm.doctor_id} onValueChange={(value) => setOrderForm({...orderForm, doctor_id: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select doctor" />
                          </SelectTrigger>
                          <SelectContent>
                            {doctors.map((doctor) => (
                              <SelectItem key={doctor.id} value={doctor.id}>
                                {doctor.name} - {doctor.specialization}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Tests to Order</Label>
                        <div className="border rounded-md p-4 max-h-64 overflow-y-auto space-y-3">
                          {testHierarchy.map((test) => (
                            <div key={test.id} className="border rounded-lg p-3 bg-slate-50">
                              <div className="flex items-center space-x-2 mb-2">
                                <input
                                  type="checkbox"
                                  id={`test-${test.id}`}
                                  checked={orderForm.test_ids.includes(test.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setOrderForm({...orderForm, test_ids: [...orderForm.test_ids, test.id]});
                                    } else {
                                      setOrderForm({...orderForm, test_ids: orderForm.test_ids.filter(id => id !== test.id)});
                                    }
                                  }}
                                  className="h-4 w-4"
                                />
                                <label htmlFor={`test-${test.id}`} className="flex-1 text-sm font-medium">
                                  <span className="font-semibold">{test.name}</span>
                                  <span className="text-slate-500 ml-2">({test.code}) - ₹{test.price}</span>
                                  {test.is_parent && <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">Panel</span>}
                                </label>
                              </div>
                              
                              {test.children && test.children.length > 0 && (
                                <div className="ml-6 space-y-1">
                                  <p className="text-xs text-slate-600 font-medium">Includes {test.children.length} sub-tests:</p>
                                  <div className="grid grid-cols-2 gap-1">
                                    {test.children.map((subTest) => (
                                      <div key={subTest.id} className="text-xs text-slate-600 flex items-center">
                                        <span>• {subTest.name} ({subTest.code})</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              {test.description && (
                                <p className="text-xs text-slate-500 mt-2">{test.description}</p>
                              )}
                            </div>
                          ))}
                        </div>
                        <p className="text-sm text-slate-500 mt-2">
                          Selected: {orderForm.test_ids.length} test(s) | 
                          Total: ₹{orderForm.test_ids.reduce((total, testId) => {
                            const test = tests.find(t => t.id === testId);
                            return total + (test?.price || 0);
                          }, 0)}
                        </p>
                      </div>
                      <div>
                        <Label htmlFor="order-notes">Notes (Optional)</Label>
                        <Textarea
                          id="order-notes"
                          value={orderForm.notes}
                          onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                          placeholder="Additional notes for this order..."
                        />
                      </div>
                      <Button 
                        onClick={createOrder} 
                        disabled={loading || !orderForm.patient_id || !orderForm.doctor_id || orderForm.test_ids.length === 0} 
                        className="w-full bg-red-500 hover:bg-red-600"
                      >
                        {loading ? 'Creating...' : 'Create Order'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Doctor</TableHead>
                        <TableHead>Tests</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Order Date</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => {
                        const patient = patients.find(p => p.id === order.patient_id);
                        const doctor = doctors.find(d => d.id === order.doctor_id);
                        const orderTests = tests.filter(t => order.test_ids.includes(t.id));
                        
                        return (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono text-sm">{order.id.slice(0, 8)}...</TableCell>
                            <TableCell className="font-medium">{patient?.name || 'Unknown'}</TableCell>
                            <TableCell>{doctor?.name || 'Unknown'}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {orderTests.map((test) => (
                                  <Badge key={test.id} variant="secondary" className="text-xs">
                                    {test.code}
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(order.status)}>
                                {getStatusIcon(order.status)}
                                <span className="ml-1 capitalize">{order.status.replace('_', ' ')}</span>
                              </Badge>
                            </TableCell>
                            <TableCell>{new Date(order.order_date).toLocaleDateString()}</TableCell>
                            <TableCell className="max-w-xs truncate">{order.notes || '-'}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Results */}
            <TabsContent value="results" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Test Results</h2>
                  <p className="text-slate-600 mt-1">Enter and manage test results for all sub-tests</p>
                </div>
                <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-500 hover:bg-red-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Result
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add Test Result</DialogTitle>
                      <DialogDescription>Enter test result values for individual tests or sub-tests</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="result-order">Test Order</Label>
                        <Select value={resultForm.order_id} onValueChange={async (value) => {
                          setResultForm({...resultForm, order_id: value, test_id: ''});
                          // Fetch order results to show pending tests
                          try {
                            const response = await axios.get(`${API}/results/order/${value}`);
                            setSelectedOrderResults(response.data);
                            setPendingSubTests(response.data.pending_tests || []);
                          } catch (error) {
                            console.error('Error fetching order results:', error);
                          }
                        }}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select order" />
                          </SelectTrigger>
                          <SelectContent>
                            {orders.map((order) => {
                              const patient = patients.find(p => p.id === order.patient_id);
                              return (
                                <SelectItem key={order.id} value={order.id}>
                                  {patient?.name || 'Unknown'} - {new Date(order.order_date).toLocaleDateString()}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {resultForm.order_id && pendingSubTests.length > 0 && (
                        <div>
                          <Label htmlFor="result-test">Available Tests to Enter Results</Label>
                          <Select value={resultForm.test_id} onValueChange={(value) => setResultForm({...resultForm, test_id: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select test" />
                            </SelectTrigger>
                            <SelectContent>
                              {pendingSubTests.map((test) => (
                                <SelectItem key={test.id} value={test.id}>
                                  <div className="flex flex-col">
                                    <span className="font-medium">{test.name} ({test.code})</span>
                                    {test.reference_ranges && test.reference_ranges.length > 0 && (
                                      <span className="text-xs text-slate-500">
                                        Range: {test.reference_ranges[0].min_value || 0} - {test.reference_ranges[0].max_value || 'N/A'} {test.reference_ranges[0].unit}
                                      </span>
                                    )}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          
                          {pendingSubTests.length > 0 && (
                            <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                              <h4 className="text-sm font-medium text-blue-800 mb-2">Pending Results ({pendingSubTests.length})</h4>
                              <div className="space-y-1">
                                {pendingSubTests.map((test) => (
                                  <div key={test.id} className="text-xs text-blue-600 flex items-center justify-between">
                                    <span>{test.name} ({test.code})</span>
                                    {test.reference_ranges && test.reference_ranges.length > 0 && (
                                      <span className="text-blue-500">
                                        {test.reference_ranges[0].min_value || 0} - {test.reference_ranges[0].max_value || 'N/A'} {test.reference_ranges[0].unit}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="result-value">Result Value</Label>
                          <Input
                            id="result-value"
                            type="number"
                            step="0.01"
                            value={resultForm.value}
                            onChange={(e) => setResultForm({...resultForm, value: e.target.value})}
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <Label htmlFor="result-unit">Unit</Label>
                          <Input
                            id="result-unit"
                            value={resultForm.unit}
                            onChange={(e) => setResultForm({...resultForm, unit: e.target.value})}
                            placeholder="g/dL, mg/dL, etc."
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="result-remarks">Remarks (Optional)</Label>
                        <Textarea
                          id="result-remarks"
                          value={resultForm.remarks}
                          onChange={(e) => setResultForm({...resultForm, remarks: e.target.value})}
                          placeholder="Additional remarks about the result..."
                        />
                      </div>
                      
                      <Button 
                        onClick={createResult} 
                        disabled={loading || !resultForm.order_id || !resultForm.test_id || !resultForm.value || !resultForm.unit} 
                        className="w-full bg-red-500 hover:bg-red-600"
                      >
                        {loading ? 'Adding...' : 'Add Result'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    {orders.map((order) => {
                      const patient = patients.find(p => p.id === order.patient_id);
                      const doctor = doctors.find(d => d.id === order.doctor_id);
                      const orderResults = results.filter(r => r.order_id === order.id);
                      const orderedTests = tests.filter(t => order.test_ids.includes(t.id));
                      
                      if (orderResults.length === 0) return null;
                      
                      return (
                        <div key={order.id} className="border rounded-lg overflow-hidden">
                          <div className="bg-slate-50 p-4 border-b">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold text-lg">{patient?.name || 'Unknown Patient'}</h3>
                                <p className="text-sm text-slate-600">
                                  Doctor: {doctor?.name || 'Unknown'} | 
                                  Order Date: {new Date(order.order_date).toLocaleDateString()} |
                                  Order ID: {order.id.slice(0, 8)}...
                                </p>
                              </div>
                              <Badge variant={getStatusBadgeVariant(order.status)}>
                                {getStatusIcon(order.status)}
                                <span className="ml-1 capitalize">{order.status.replace('_', ' ')}</span>
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="p-4">
                            <h4 className="font-medium mb-3">Test Results</h4>
                            <div className="space-y-4">
                              {orderedTests.map((test) => {
                                const testResults = orderResults.filter(r => r.test_id === test.id);
                                const testHierarchyItem = testHierarchy.find(th => th.id === test.id);
                                
                                if (test.is_parent && testHierarchyItem?.children) {
                                  // Show parent test with sub-test results
                                  return (
                                    <div key={test.id} className="border rounded-lg p-4">
                                      <h5 className="font-medium text-lg mb-3">{test.name} ({test.code})</h5>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {testHierarchyItem.children.map((subTest) => {
                                          const subTestResult = orderResults.find(r => r.test_id === subTest.id);
                                          return (
                                            <div key={subTest.id} className="border rounded p-3 bg-slate-50">
                                              <div className="flex items-center justify-between mb-2">
                                                <span className="font-medium">{subTest.name}</span>
                                                <Badge variant="secondary">{subTest.code}</Badge>
                                              </div>
                                              {subTestResult ? (
                                                <div className="space-y-1">
                                                  <div className="flex items-center justify-between">
                                                    <span className="text-lg font-semibold">{subTestResult.value} {subTestResult.unit}</span>
                                                    <Badge variant={getStatusBadgeVariant(subTestResult.status)}>
                                                      {getStatusIcon(subTestResult.status)}
                                                      <span className="ml-1 capitalize">{subTestResult.status}</span>
                                                    </Badge>
                                                  </div>
                                                  {subTest.reference_ranges && subTest.reference_ranges.length > 0 && (
                                                    <div className="text-xs text-slate-600">
                                                      <span className="font-medium">Normal Range:</span>
                                                      {subTest.reference_ranges.map((range, idx) => (
                                                        <div key={idx}>
                                                          {range.min_value !== null && range.max_value !== null 
                                                            ? `${range.min_value} - ${range.max_value} ${range.unit}`
                                                            : range.min_value !== null 
                                                              ? `> ${range.min_value} ${range.unit}`
                                                              : `< ${range.max_value} ${range.unit}`
                                                          }
                                                          {range.range_name && ` (${range.range_name})`}
                                                        </div>
                                                      ))}
                                                    </div>
                                                  )}
                                                  {subTestResult.remarks && (
                                                    <p className="text-xs text-slate-600 mt-1">{subTestResult.remarks}</p>
                                                  )}
                                                </div>
                                              ) : (
                                                <div className="text-slate-500 text-sm">No result entered yet</div>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                } else if (testResults.length > 0) {
                                  // Show individual test results
                                  return testResults.map((result) => (
                                    <div key={result.id} className="border rounded p-3 bg-white">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="font-medium">{test.name} ({test.code})</span>
                                        <Badge variant={getStatusBadgeVariant(result.status)}>
                                          {getStatusIcon(result.status)}
                                          <span className="ml-1 capitalize">{result.status}</span>
                                        </Badge>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-lg font-semibold">{result.value} {result.unit}</span>
                                        <span className="text-sm text-slate-500">
                                          {new Date(result.result_date).toLocaleDateString()}
                                        </span>
                                      </div>
                                      {result.remarks && (
                                        <p className="text-sm text-slate-600 mt-2">{result.remarks}</p>
                                      )}
                                    </div>
                                  ));
                                }
                                return null;
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Toaster />
    </div>
  );
}

export default App;