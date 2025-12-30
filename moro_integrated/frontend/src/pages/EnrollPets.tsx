import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, PawPrint, Trash2, Dog, Cat, Bird } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Toggle } from '../components/ui/Toggle';
import { api } from '../services/api';
import { EnrolledPet } from '../types';

export const EnrollPets = () => {
    const [enrolledPets, setEnrolledPets] = useState<EnrolledPet[]>([]);
    const [name, setName] = useState('');
    const [petType, setPetType] = useState<'dog' | 'cat' | 'bird'>('dog');
    const [restrictedArea, setRestrictedArea] = useState(true);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadEnrolledPets();
    }, []);

    const loadEnrolledPets = async () => {
        try {
            const result = await api.listPets();
            if (result.success) {
                setEnrolledPets(result.pets);
            }
        } catch (error) {
            console.log('Failed to load pets');
        }
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 }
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

    const enrollPet = async () => {
        if (!capturedImage || !name.trim()) {
            setMessage({ type: 'error', text: 'Please provide both an image and a name.' });
            return;
        }

        setLoading(true);
        try {
            const result = await api.enrollPet(capturedImage, name.trim(), petType, restrictedArea);
            if (result.success) {
                setMessage({ type: 'success', text: `Successfully enrolled ${result.name} the ${result.type}!` });
                setCapturedImage(null);
                setName('');
                loadEnrolledPets();
            } else {
                setMessage({ type: 'error', text: result.error || 'Failed to enroll pet.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to connect to server. Make sure the backend is running.' });
        }
        setLoading(false);
    };

    const deletePet = async (petName: string) => {
        if (!confirm(`Are you sure you want to delete ${petName}?`)) return;

        try {
            const result = await api.deletePet(petName);
            if (result.success) {
                setMessage({ type: 'success', text: `Deleted ${petName} successfully.` });
                loadEnrolledPets();
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to delete pet.' });
        }
    };

    const getPetIcon = (type: string) => {
        switch (type) {
            case 'dog': return <Dog size={20} className="text-amber-500" />;
            case 'cat': return <Cat size={20} className="text-orange-500" />;
            case 'bird': return <Bird size={20} className="text-sky-500" />;
            default: return <PawPrint size={20} className="text-purple-500" />;
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white flex items-center gap-3">
                    <PawPrint className="text-purple-500" /> Pet Enrollment
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2">
                    Register your pets for tracking. Get alerts when they leave restricted areas or cross boundaries.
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
                            <Camera size={20} className="text-purple-500" />
                            Add Your Pet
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
                                    <PawPrint size={64} className="mb-4 opacity-30" />
                                    <p>No image captured</p>
                                </div>
                            )}
                            <canvas ref={canvasRef} className="hidden" />
                        </div>

                        {/* Camera Controls */}
                        <div className="flex gap-3">
                            {!isCapturing && !capturedImage && (
                                <>
                                    <Button onClick={startCamera} className="flex-1 bg-purple-600 hover:bg-purple-700">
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
                                    <Button onClick={capturePhoto} className="flex-1 bg-purple-600 hover:bg-purple-700">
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

                        {/* Pet Details */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                                    Pet's Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g., Buddy, Whiskers..."
                                    className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                                    Pet Type
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {([
                                        { type: 'dog' as const, icon: Dog, color: 'amber' },
                                        { type: 'cat' as const, icon: Cat, color: 'orange' },
                                        { type: 'bird' as const, icon: Bird, color: 'sky' },
                                    ]).map(({ type, icon: Icon, color }) => (
                                        <button
                                            key={type}
                                            onClick={() => setPetType(type)}
                                            className={`p-4 rounded-lg border text-sm font-medium transition-all flex flex-col items-center gap-2
                        ${petType === type
                                                    ? `border-${color}-500 bg-${color}-50 dark:bg-${color}-900/20 text-${color}-600`
                                                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'
                                                }`}
                                            style={petType === type ? { borderColor: color === 'amber' ? '#f59e0b' : color === 'orange' ? '#f97316' : '#0ea5e9', backgroundColor: color === 'amber' ? 'rgba(245, 158, 11, 0.1)' : color === 'orange' ? 'rgba(249, 115, 22, 0.1)' : 'rgba(14, 165, 233, 0.1)' } : {}}
                                        >
                                            <Icon size={24} className={petType === type ? '' : 'text-zinc-400'} style={petType === type ? { color: color === 'amber' ? '#f59e0b' : color === 'orange' ? '#f97316' : '#0ea5e9' } : {}} />
                                            {type.charAt(0).toUpperCase() + type.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                                <div>
                                    <p className="font-medium text-zinc-700 dark:text-zinc-300">Restricted Area Alerts</p>
                                    <p className="text-sm text-zinc-500">Get notified if pet leaves the yard/home</p>
                                </div>
                                <Toggle enabled={restrictedArea} onChange={setRestrictedArea} />
                            </div>
                        </div>

                        {/* Enroll Button */}
                        <Button
                            onClick={enrollPet}
                            isLoading={loading}
                            disabled={!capturedImage || !name.trim()}
                            className="w-full bg-purple-600 hover:bg-purple-700"
                            size="lg"
                        >
                            <PawPrint size={20} className="mr-2" /> Enroll Pet
                        </Button>
                    </CardContent>
                </Card>

                {/* Enrolled Pets List */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <PawPrint size={20} className="text-purple-500" />
                            Enrolled Pets ({enrolledPets.length})
                        </h2>
                    </CardHeader>
                    <CardContent>
                        {enrolledPets.length === 0 ? (
                            <div className="text-center py-12 text-zinc-500">
                                <PawPrint size={48} className="mx-auto mb-4 opacity-30" />
                                <p>No pets enrolled yet.</p>
                                <p className="text-sm">Add your furry friends to start tracking.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
                                {enrolledPets.map((pet) => (
                                    <div key={pet.name} className="group relative rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 hover:border-purple-500/50 transition-all">
                                        <img
                                            src={pet.thumbnail}
                                            alt={pet.name}
                                            className="w-full aspect-square object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                        <div className="absolute bottom-0 left-0 right-0 p-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-semibold text-white flex items-center gap-2">
                                                        {getPetIcon(pet.type)} {pet.name}
                                                    </p>
                                                    <p className="text-xs text-zinc-300">
                                                        {pet.restricted_area_alert ? '🔔 Area alerts ON' : '🔕 No alerts'}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => deletePet(pet.name)}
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
