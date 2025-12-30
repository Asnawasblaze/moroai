const API_BASE = '/api';

export const api = {
    // Camera
    async startCamera() {
        const res = await fetch(`${API_BASE}/camera/start`, { method: 'POST' });
        return res.json();
    },

    async stopCamera() {
        const res = await fetch(`${API_BASE}/camera/stop`, { method: 'POST' });
        return res.json();
    },

    getVideoFeedUrl() {
        return `${API_BASE}/video_feed`;
    },

    // Stats
    async getStats() {
        const res = await fetch(`${API_BASE}/stats`);
        return res.json();
    },

    // Models
    async toggleModel(model: string, enabled: boolean) {
        const res = await fetch(`${API_BASE}/models/toggle`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model, enabled }),
        });
        return res.json();
    },

    async getModelsStatus() {
        const res = await fetch(`${API_BASE}/models/status`);
        return res.json();
    },

    // Faces
    async enrollFace(image: string, name: string, role: string) {
        const res = await fetch(`${API_BASE}/faces/enroll`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image, name, role }),
        });
        return res.json();
    },

    async listFaces() {
        const res = await fetch(`${API_BASE}/faces/list`);
        return res.json();
    },

    async deleteFace(name: string) {
        const res = await fetch(`${API_BASE}/faces/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name }),
        });
        return res.json();
    },

    // Pets
    async enrollPet(image: string, name: string, type: string, restrictedArea: boolean) {
        const res = await fetch(`${API_BASE}/pets/enroll`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image, name, type, restricted_area: restrictedArea }),
        });
        return res.json();
    },

    async listPets() {
        const res = await fetch(`${API_BASE}/pets/list`);
        return res.json();
    },

    async deletePet(name: string) {
        const res = await fetch(`${API_BASE}/pets/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name }),
        });
        return res.json();
    },

    // Siren
    async toggleSiren() {
        const res = await fetch(`${API_BASE}/siren/toggle`, { method: 'POST' });
        return res.json();
    },

    // History
    async getAlerts() {
        const res = await fetch(`${API_BASE}/alerts`);
        return res.json();
    },

    async getEventHistory(limit = 50, model = '') {
        const res = await fetch(`${API_BASE}/history/events?limit=${limit}&model=${model}`);
        return res.json();
    },

    async getVisitorHistory(date?: string) {
        const param = date ? `?date=${date}` : '';
        const res = await fetch(`${API_BASE}/history/visitors${param}`);
        return res.json();
    },

    async getAttendance(date?: string) {
        const param = date ? `?date=${date}` : '';
        const res = await fetch(`${API_BASE}/history/attendance${param}`);
        return res.json();
    },
};
