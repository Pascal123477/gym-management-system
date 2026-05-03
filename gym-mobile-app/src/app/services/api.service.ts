import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router'; // ✅ Added Router for redirection

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  
  /**
   * 🛠️ CONNECTION TROUBLESHOOTING:
   * 1. If using a browser on the same PC: Use 'http://localhost:5000/api'
   * 2. If using a physical phone/emulator: Use your computer's IP (e.g., 'http://192.168.1.5:5000/api')
   * 3. Ensure your Node.js server has app.use(cors()) installed and enabled!
   */
  private baseUrl = 'http://localhost:5000/api'; 

  constructor(private http: HttpClient, private router: Router) {} // ✅ Injected Router

  // 1. Function to send login data to the backend
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, credentials);
  }

  // ✅ 1b. Function to handle logout
  logout() {
    // 1. Inform the backend (optional, but good practice)
    this.http.post(`${this.baseUrl}/auth/logout`, {}).subscribe();

    // 2. Remove the token and any user data from local storage
    localStorage.removeItem('token');
    localStorage.removeItem('user'); // Or whatever key you use for user info

    // 3. Redirect to the login page
    this.router.navigate(['/login']);
    
    console.log('✅ Session cleared. User logged out.');
  }

  // 2. Function to register a new user/admin
  register(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, userData);
  }

  // ✅ Function to handle "Forgot Password" requests (Requesting the link)
  requestPasswordReset(email: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/forgot-password`, { email });
  }

  // ✅ NEW: Function to finalize the password reset (Sending the new password)
  completePasswordReset(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/reset-password`, data);
  }

  // --- Member Management Functions ---

  // 3. Get member counts for the dashboard cards
  getMemberCounts(): Observable<any> {
    return this.http.get(`${this.baseUrl}/members/count`);
  }

  // 4. Register a new gym member
  registerMember(memberData: any): Observable<any> {
    // ✅ Added a check to ensure price is sent as a number, not a string
    const formattedData = {
      ...memberData,
      price: Number(memberData.price || 0)
    };
    
    // 🛠️ FIX: Changed from /members/register to /auth/register-member 
    // to match where we actually put the code in authRoutes.js
    return this.http.post(`${this.baseUrl}/auth/register-member`, formattedData);
  }

  // 5. Get all members for the management list
  // ✅ UPDATE: This now hits the route where we fixed the subPrice aggregation
  getMembers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/members`);
  }

  // ✅ NEW: 5b. Get a single member by ID (Added for verification logic)
  getMemberById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/members/${id}`);
  }

  // 6. ✅ Update member status (Inactivate/Activate)
  updateMemberStatus(id: string, status: string): Observable<any> {
    if (!id) console.error("ApiService Error: No ID provided for status update!");
    return this.http.patch(`${this.baseUrl}/members/${id}`, { status });
  }

  // 7. ✅ Delete a member permanently
  deleteMember(id: string): Observable<any> {
    if (!id) console.error("ApiService Error: No ID provided for deletion!");
    return this.http.delete(`${this.baseUrl}/members/${id}`);
  }

  // --- Subscription Functions ---

  // 8. ✅ Add a new subscription for a member
  addSubscription(subscriptionData: any): Observable<any> {
    // 🛠️ FIX: Changed from /subscriptions/add to /auth/register-subscription
    // to match the route added in authRoutes.js and prevent 404s
    return this.http.post(`${this.baseUrl}/auth/register-subscription`, subscriptionData);
  }

  // --- Attendance Functions ---

  // 9. ✅ Check-in a member via QR/Fingerprint ID
  checkInMember(memberId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/attendance/checkin`, { memberId });
  }

  // ✅ NEW: 9b. Check-out a member to end their session
  checkOutMember(memberId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/attendance/checkout`, { memberId });
  }

  // 10. ✅ Get the list of everyone who checked in today
  getTodayAttendance(): Observable<any> {
    return this.http.get(`${this.baseUrl}/attendance/today`);
  }

  // ✅ NEW: 11. Get Dashboard Summary (Active vs Expired vs Today's Checkins)
  getDashboardSummary(): Observable<any> {
    return this.http.get(`${this.baseUrl}/attendance/dashboard/summary`);
  }

  // ✅ NEW: 12. Get Hourly Stats for the Dashboard Chart
  getHourlyStats(): Observable<any> {
    return this.http.get(`${this.baseUrl}/attendance/stats/today`);
  }

  // ✅ NEW: 13. Update member details (Full Edit)
  updateMember(id: string, memberData: any): Observable<any> {
    if (!id) console.error("ApiService Error: No ID provided for member update!");
    return this.http.put(`${this.baseUrl}/members/${id}`, memberData);
  }

  // ✅ NEW: 14. Get Revenue and Dashboard Reports
  // 🛠️ FIX: Ensure this hits the fixed reportroutes.js
  getRevenueReport(): Observable<any> {
    return this.http.get(`${this.baseUrl}/reports/dashboard`);
  }

  // --- ✅ NEW: Trainer & Class Management ---

  // 15. Get all trainers
  getTrainers(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/trainers`);
  }

  // 16. Add a new trainer
  addTrainer(trainerData: any): Observable<any> {
    // Note: ensure your backend route is correct for /trainers/add
    return this.http.post<any>(`${this.baseUrl}/trainers/add`, trainerData);
  }

  // 17. Get all gym classes
  getClasses(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/classes`);
  }

  // 18. Create a new class
  createClass(classData: any): Observable<any> {
    // Note: ensure your backend route is correct for /classes/create
    return this.http.post<any>(`${this.baseUrl}/classes/create`, classData);
  }
}