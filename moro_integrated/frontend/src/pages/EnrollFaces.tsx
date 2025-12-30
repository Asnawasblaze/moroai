import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, UserPlus, Trash2, User, Users, Briefcase, Home } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { api } from '../services/api';
import { EnrolledFace } from '../types';

export const EnrollFaces = () => {
    const [enrolledFaces, setEnrolledFaces] = useState<EnrolledFace[]>([]);
    const [name, setName] = useState('');
    const [role, setRole] = useState<'Family' | 'Staff' | 'Guest'>('Guest');
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadEnrolledFaces();
    }, []);

    const loadEnrolledFaces = async () => {
        try {
            const result = await api.listFaces();
            if (result.success) {
                setEnrolledFaces(result.faces);
            }
        } catch (error) {
            console.log('Failed to load faces');
        }
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' }
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setIsCapturing(true);
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Could not access camera. Please check permissions.' });
        }
    };

    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsCapturing(false);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const canvas = canvasRef.current;
            const video = videoRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0);
                const imageData = canvas.toDataURL('image/jpeg', 0.8);
                setCapturedImage(imageData);
                stopCamera();
            }
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCapturedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const enrollFace = async () => {
        if (!capturedImage || !name.trim()) {
            setMessage({ type: 'error', text: 'Please provide both an image and a name.' });
            return;
        }

        setLoading(true);
        try {
            const result = await api.enrollFace(capturedImage, name.trim(), role);
            if (result.success) {
                setMessage({ type: 'success', text: `Successfully enrolled ${result.name} as ${result.role}!` });
                setCapturedImage(null);
                setName('');
                setRole('Guest');
                loadEnrolledFaces();
            } else {
                setMessage({ type: 'error', text: result.error || 'Failed to enroll face.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to connect to server. Make sure the backend is running.' });
        }
        setLoading(false);
    };

    const deleteFace = async (faceName: string) => {
        if (!confirm(`Are you sure you want to delete ${faceName}?`)) return;

        try {
            const result = await api.deleteFace(faceName);
            if (result.success) {
                setMessage({ type: 'success', text: `Deleted ${faceName} successfully.` });
                loadEnrolledFaces();
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to delete face.' });
        }
    };

    const getRoleIcon = (roleType: string) => {
        switch (roleType) {
            case 'Family': return <Home size={16} className="text-green-500" />;
            case 'Staff': return <Briefcase size={16} className="text-blue-500" />;
            default: return <User size={16} className="text-zinc-500" />;
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white flex items-center gap-3">
                    <UserPlus className="text-brand-500" /> Face Enrollment
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2">
                    Add known faces to enable recognition. The system will identify these people and distinguish them from unknown visitors.
                </p>
            </div>

            {/* Message Banner */}
            {message && (
                <div className={`p-4 rounded-lg flex items-center justify-between ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/30' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/30'}`}>
                    <span>{message.text}</span>
                    <button onClick={() => setMessage(null)} className="text-current opacity-70 hover:opacity-100">&times;</button>
                </div>
            )}

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Enrollment Form */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Camera size={20} className="text-brand-500" />
                            Capture or Upload Photo
                        </h2>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Camera/Image Preview */}
                        <div className="relative aspect-video bg-zinc-100 dark:bg-zinc-800 rounded-xl overflow-hidden">
                            {isCapturing ? (
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-cover"
                                />
                            ) : capturedImage ? (
                                <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500">
                                    <User size={64} className="mb-4 opacity-30" />
                                    <p>No image captured</p>
                                </div>
                            )}
                            <canvas ref={canvasRef} className="hidden" />
                        </div>

                        {/* Camera Controls */}
                        <div className="flex gap-3">
                            {!isCapturing && !capturedImage && (
                                <>
                                    <Button onClick={startCamera} className="flex-1">
                                        <Camera size={18} className="mr-2" /> Open Camera
                                    </Button>
                                    <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="flex-1">
                                        <Upload size={18} className="mr-2" /> Upload Photo
                                    </Button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                </>
                            )}
                            {isCapturing && (
                                <>
                                    <Button onClick={capturePhoto} className="flex-1">
                                        <Camera size={18} className="mr-2" /> Capture Photo
                                    </Button>
                                    <Button variant="outline" onClick={stopCamera} className="flex-1">
                                        Cancel
                                    </Button>
                                </>
                            )}
                            {capturedImage && (
                                <Button variant="outline" onClick={() => setCapturedImage(null)} className="w-full">
                                    Retake Photo
                                </Button>
                            )}
                        </div>

                        {/* Name & Role Input */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                                    Person's Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter name..."
                                    className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                                    Role
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {(['Family', 'Staff', 'Guest'] as const).map((r) => (
                                        <button
                                            key={r}
                                            onClick={() => setRole(r)}
                                            className={`p-3 rounded-lg border text-sm font-medium transition-all flex items-center justify-center gap-2
                        ${role === r
                                                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                                                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'
                                                }`}
                                        >
                                            {getRoleIcon(r)} {r}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Enroll Button */}
                        <Button
                            onClick={enrollFace}
                            isLoading={loading}
                            disabled={!capturedImage || !name.trim()}
                            className="w-full"
                            size="lg"
                        >
                            <UserPlus size={20} className="mr-2" /> Enroll Face
                        </Button>
                    </CardContent>
                </Card>

                {/* Enrolled Faces List */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Users size={20} className="text-brand-500" />
                            Enrolled Faces ({enrolledFaces.length})
                        </h2>
                    </CardHeader>
                    <CardContent>
                        {enrolledFaces.length === 0 ? (
                            <div className="text-center py-12 text-zinc-500">
                                <User size={48} className="mx-auto mb-4 opacity-30" />
                                <p>No faces enrolled yet.</p>
                                <p className="text-sm">Add your first face to get started.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
                                {enrolledFaces.map((face) => (
                                    <div key={face.name} className="group relative rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 hover:border-brand-500/50 transition-all">
                                        <img
                                            src={face.thumbnail}
                                            alt={face.name}
                                            className="w-full aspect-square object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                        <div className="absolute bottom-0 left-0 right-0 p-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-semibold text-white">{face.name}</p>
                                                    <p className="text-xs text-zinc-300 flex items-center gap-1">
                                                        {getRoleIcon(face.role)} {face.role}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => deleteFace(face.name)}
                                                    className="p-2 bg-red-500/80 hover:bg-red-600 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
