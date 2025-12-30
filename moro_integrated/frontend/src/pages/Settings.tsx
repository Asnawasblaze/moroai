import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Camera, Bell, Shield, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Toggle } from '../components/ui/Toggle';
import { api } from '../services/api';

export const Settings = () => {
    const [settings, setSettings] = useState({
        notifications: true,
        soundAlerts: true,
        autoSiren: false,
        lowLightMode: false,
        recordOnAlert: true,
    });

    const [cameraStatus, setCameraStatus] = useState<{
        active: boolean;
        fps?: number;
    }>({ active: false });

    useEffect(() => {
        checkCameraStatus();
    }, []);

    const checkCameraStatus = async () => {
        try {
            const stats = await api.getStats();
            setCameraStatus({ active: stats.camera_active });
        } catch {
            setCameraStatus({ active: false });
        }
    };

    const handleSettingChange = (key: keyof typeof settings, value: boolean) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        // In a real app, you'd save this to the backend
    };

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white flex items-center gap-3">
                    <SettingsIcon className="text-brand-500" /> Settings
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2">
                    Configure your Moro AI system preferences.
                </p>
            </div>

            {/* Camera Settings */}
            <Card>
                <CardHeader>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Camera size={20} className="text-brand-500" />
                        Camera Settings
                    </h2>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                        <div>
                            <p className="font-medium text-zinc-700 dark:text-zinc-300">Camera Status</p>
                            <p className="text-sm text-zinc-500">
                                {cameraStatus.active ? '🟢 Camera is active' : '🔴 Camera is offline'}
                            </p>
                        </div>
                        <Button variant={cameraStatus.active ? 'outline' : 'primary'} onClick={checkCameraStatus}>
                            <RefreshCw size={16} className="mr-2" /> Refresh
                        </Button>
                    </div>

                    <SettingRow
                        label="Low Light Mode"
                        description="Optimize detection for dark environments"
                        enabled={settings.lowLightMode}
                        onChange={(val) => handleSettingChange('lowLightMode', val)}
                    />

                    <SettingRow
                        label="Record on Alert"
                        description="Automatically save snapshots when alerts are triggered"
                        enabled={settings.recordOnAlert}
                        onChange={(val) => handleSettingChange('recordOnAlert', val)}
                    />
                </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card>
                <CardHeader>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Bell size={20} className="text-brand-500" />
                        Notification Settings
                    </h2>
                </CardHeader>
                <CardContent className="space-y-4">
                    <SettingRow
                        label="Push Notifications"
                        description="Get notified for important events"
                        enabled={settings.notifications}
                        onChange={(val) => handleSettingChange('notifications', val)}
                    />

                    <SettingRow
                        label="Sound Alerts"
                        description="Play audio when threats are detected"
                        enabled={settings.soundAlerts}
                        onChange={(val) => handleSettingChange('soundAlerts', val)}
                    />

                    <SettingRow
                        label="Auto-Siren"
                        description="Automatically trigger siren for unknown intruders"
                        enabled={settings.autoSiren}
                        onChange={(val) => handleSettingChange('autoSiren', val)}
                    />
                </CardContent>
            </Card>

            {/* Security Settings */}
            <Card>
                <CardHeader>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Shield size={20} className="text-brand-500" />
                        Security & Privacy
                    </h2>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-900/30">
                        <p className="font-medium text-green-700 dark:text-green-400 flex items-center gap-2">
                            <Shield size={18} /> Privacy First
                        </p>
                        <p className="text-sm text-green-600 dark:text-green-500 mt-1">
                            All AI processing happens locally on your device. Your video never leaves your network.
                        </p>
                    </div>

                    <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                        <p className="font-medium text-zinc-700 dark:text-zinc-300 mb-2">Data Storage</p>
                        <ul className="text-sm text-zinc-500 space-y-1">
                            <li>• Face images stored in: <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">backend/faces/</code></li>
                            <li>• Pet images stored in: <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">backend/pets/</code></li>
                            <li>• Event logs stored in: <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">backend/logs/</code></li>
                            <li>• Snapshots stored in: <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">backend/snapshots/</code></li>
                        </ul>
                    </div>
                </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-200 dark:border-red-900/30">
                <CardHeader className="bg-red-50 dark:bg-red-900/10">
                    <h2 className="text-lg font-semibold flex items-center gap-2 text-red-700 dark:text-red-400">
                        <Trash2 size={20} />
                        Danger Zone
                    </h2>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-200 dark:border-red-900/30">
                        <div>
                            <p className="font-medium text-red-700 dark:text-red-400">Clear All Logs</p>
                            <p className="text-sm text-red-600 dark:text-red-500">Remove all event history and visitor logs</p>
                        </div>
                        <Button variant="danger" size="sm">
                            Clear Logs
                        </Button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-200 dark:border-red-900/30">
                        <div>
                            <p className="font-medium text-red-700 dark:text-red-400">Delete All Enrolled Faces</p>
                            <p className="text-sm text-red-600 dark:text-red-500">Remove all enrolled faces and start fresh</p>
                        </div>
                        <Button variant="danger" size="sm">
                            Delete All
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

const SettingRow: React.FC<{
    label: string;
    description: string;
    enabled: boolean;
    onChange: (val: boolean) => void;
}> = ({ label, description, enabled, onChange }) => (
    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <div>
            <p className="font-medium text-zinc-700 dark:text-zinc-300">{label}</p>
            <p className="text-sm text-zinc-500">{description}</p>
        </div>
        <Toggle enabled={enabled} onChange={onChange} />
    </div>
);
