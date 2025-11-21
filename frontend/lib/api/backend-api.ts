/**
 * Backend API Client
 * Communicates with Express server on port 4001
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4001';

export interface BookingData {
  customer_name: string;
  customer_phone: string;
  service_address: string;
  preferred_date: string;
  preferred_time: string;
  package_type: string;
  service_name: string;
  vehicle_type: string;
  total_price: number;
}

export interface ComplaintData {
  complaint_details: string;
  customer_contact: string;
}

/**
 * Create a new car wash booking
 */
export async function createBooking(bookingData: BookingData) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create booking');
    }

    return data;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
}

/**
 * Create a new complaint
 */
export async function createComplaint(complaintData: ComplaintData) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(complaintData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create complaint');
    }

    return data;
  } catch (error) {
    console.error('Error creating complaint:', error);
    throw error;
  }
}

/**
 * Get all bookings
 */
export async function getAllBookings(filters?: { status?: string; date?: string }) {
  try {
    const queryParams = new URLSearchParams();
    if (filters?.status) queryParams.append('status', filters.status);
    if (filters?.date) queryParams.append('date', filters.date);

    const response = await fetch(
      `${BACKEND_URL}/api/bookings?${queryParams.toString()}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch bookings');
    }

    return data;
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
}

/**
 * Get all complaints
 */
export async function getAllComplaints(filters?: { status?: string }) {
  try {
    const queryParams = new URLSearchParams();
    if (filters?.status) queryParams.append('status', filters.status);

    const response = await fetch(
      `${BACKEND_URL}/api/complaints?${queryParams.toString()}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch complaints');
    }

    return data;
  } catch (error) {
    console.error('Error fetching complaints:', error);
    throw error;
  }
}

/**
 * Get current state from backend
 */
export async function getState() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/state`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch state');
    }

    return data;
  } catch (error) {
    console.error('Error fetching state:', error);
    throw error;
  }
}

/**
 * Refresh backend state and clear cache
 */
export async function refreshState() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/state/refresh`, {
      method: 'POST',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to refresh state');
    }

    return data;
  } catch (error) {
    console.error('Error refreshing state:', error);
    throw error;
  }
}

/**
 * Backend health check
 */
export async function healthCheck() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/state/health`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error checking backend health:', error);
    return { status: 'error', message: 'Backend not reachable' };
  }
}

/**
 * Create WebSocket connection to backend
 */
export function createBackendWebSocket(onMessage: (data: any) => void) {
  const wsUrl = BACKEND_URL.replace('http', 'ws');
  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log('✅ Connected to backend WebSocket');
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  ws.onclose = () => {
    console.log('❌ Disconnected from backend WebSocket');
  };

  return ws;
}
