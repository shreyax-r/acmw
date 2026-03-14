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
  // Backend uses paginated responses; prefer `results` array when present
  return res.data && Array.isArray(res.data.results) ? res.data.results : res.data;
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
export async function createEvent(eventData, imageFiles = []) {
  if (USE_MOCK) {
    await new Promise((res) => setTimeout(res, 300));
    // create a fake id
    return { id: Date.now(), ...eventData };
  }

  // If images are provided, use FormData for multipart/form-data
  if (imageFiles && imageFiles.length > 0) {
    const formData = new FormData();
    // Add all event fields
    Object.keys(eventData).forEach((key) => {
      if (eventData[key] !== null && eventData[key] !== undefined) {
        formData.append(key, eventData[key]);
      }
    });
    // Add images as uploaded_images (backend expects this field name)
    imageFiles.forEach((file) => {
      formData.append("uploaded_images", file);
    });
    
    const res = await axios.post("/events/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  }

  // Otherwise use JSON
  const res = await axios.post("/events/", eventData);
  return res.data;
}

// ======== PATCH /events/:id =========
export async function updateEvent(id, updatedData, imageFiles = []) {
  if (USE_MOCK) {
    // In mock mode we just return updated object
    return { id, ...updatedData };
  }

  // If images are provided, use FormData for multipart/form-data
  if (imageFiles && imageFiles.length > 0) {
    const formData = new FormData();
    // Add all editable fields (exclude read-only like id, images, created_by)
    const { id: _, images: __, created_by: ___, ...editableFields } = updatedData;
    Object.keys(editableFields).forEach((key) => {
      const value = editableFields[key];
      if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });
    // Add images as uploaded_images
    imageFiles.forEach((file) => {
      formData.append("uploaded_images", file);
    });
    
    const res = await axios.patch(`/events/${id}/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  }

  // Otherwise use JSON, excluding read-only fields
  const { id: _, images: __, created_by: ___, ...editableFields } = updatedData;
  const res = await axios.patch(`/events/${id}/`, editableFields);
  return res.data;
} 