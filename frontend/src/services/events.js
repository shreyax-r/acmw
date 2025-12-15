import axios from "../utils/axios";
//here initially used process.env.REACT_APP_USE_MOCK 
//but since we are using vite, we need to use import.meta.env.VITE_USE_MOCK
//as process is working on server and react is working on browser
//only variables starting with VITE_ are visible to frontend
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
// this is for mocking data until backend is done
// ======== GET /events/ =========
export async function getEvents() {
  if (USE_MOCK) {
    // simulate network latency so UI behaves realistically
    await new Promise((res) => setTimeout(res, 400));
    return [
      { id: 1, title: "Mock: Pre-orientation 1", date: "Sept 8, 2025", description: "Welcome session" },
      { id: 2, title: "Mock: Pre-orientation 2", date: "Sept 15, 2025", description: "Campus tour" },
      { id: 3, title: "Mock: Orientation", date: "Sept 17, 2025", description: "Official orientation day" },
    ];
  }

  // Real call when USE_MOCK is false
  const res = await axios.get("/events/"); // axios already has the baseURL
  return res.data; // return only the payload (not the whole axios response)
}

// ======== GET /events/:id =========
export async function getEventById(id) {
  if (USE_MOCK) {
    const events = await getEvents();
    return events.find((e) => e.id === Number(id));
  }
  const res = await axios.get(`/events/${id}/`);
  return res.data;
}

// ======== POST /events/ =========
export async function createEvent(eventData) {
  if (USE_MOCK) {
    await new Promise((res) => setTimeout(res, 300));
    // create a fake id
    return { id: Date.now(), ...eventData };
  }
  const res = await axios.post("/events/", eventData);
  return res.data;
}

// ======== PUT /events/:id =========
export async function updateEvent(id, updatedData) {
  if (USE_MOCK) {
    // In mock mode we just return updated object
    return { id, ...updatedData };
  }
  const res = await axios.put(`/events/${id}/`, updatedData);
  return res.data;
}