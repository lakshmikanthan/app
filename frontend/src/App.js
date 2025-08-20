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
    name: '', code: '', description: '', price: 0, reference_ranges: []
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
      setTestForm({ name: '', code: '', description: '', price: 0, reference_ranges: [] });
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
            <TabsContent value="tests" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Test Catalog</h2>
                  <p className="text-slate-600 mt-1">Manage available laboratory tests</p>
                </div>
                <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-500 hover:bg-red-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Test
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Test</DialogTitle>
                      <DialogDescription>Define a new laboratory test</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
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
                      <div>
                        <Label htmlFor="test-description">Description (Optional)</Label>
                        <Textarea
                          id="test-description"
                          value={testForm.description}
                          onChange={(e) => setTestForm({...testForm, description: e.target.value})}
                          placeholder="Test description"
                        />
                      </div>
                      <Button onClick={createTest} disabled={loading} className="w-full bg-red-500 hover:bg-red-600">
                        {loading ? 'Creating...' : 'Create Test'}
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
                        <TableHead>Test Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tests.map((test) => (
                        <TableRow key={test.id}>
                          <TableCell className="font-medium">{test.name}</TableCell>
                          <TableCell>{test.code}</TableCell>
                          <TableCell>₹{test.price}</TableCell>
                          <TableCell>{test.description || '-'}</TableCell>
                          <TableCell>{new Date(test.created_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Similar structure for other tabs... */}
          </Tabs>
        </div>
      </div>
      <Toaster />
    </div>
  );
}

export default App;