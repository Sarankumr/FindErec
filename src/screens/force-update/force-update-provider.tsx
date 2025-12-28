import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform, Linking } from 'react-native';
import SpInAppUpdates, {
    NeedsUpdateResponse,
    IAUUpdateKind,
    StartUpdateOptions,
    StatusUpdateEvent,
} from 'sp-react-native-in-app-updates';
import DeviceInfo from 'react-native-device-info';
import ForceUpdateModal from './force-update-modal';

const HIGH_PRIORITY_UPDATE = 5;

interface UpdateContextType {
    checkForUpdates: () => void;
    isUpdateAvailable: boolean;
    currentVersion?: string;
    latestVersion?: string;
    progress?: number;
    downloadMB?: string;
}

const UpdateContext = createContext<UpdateContextType>({
    checkForUpdates: () => {},
    isUpdateAvailable: false,
});

export const useUpdate = () => useContext(UpdateContext);

interface UpdateProviderProps {
    children: ReactNode;
}

export const UpdateProvider: React.FC<UpdateProviderProps> = ({ children }) => {
    const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
    const [updateInfo, setUpdateInfo] = useState<NeedsUpdateResponse | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [progress, setProgress] = useState(0); // 0 → 1
    const [downloadMB, setDownloadMB] = useState<string>('0 / 0 MB');

    const inAppUpdates = new SpInAppUpdates(true);
    const currentVersion = DeviceInfo.getVersion();

    /** Check for updates */
    const checkForUpdates = async () => {
        try {
            if (Platform.OS === 'android') {
                const result = await inAppUpdates.checkNeedsUpdate({
                    curVersion: currentVersion,
                });

                if (result.shouldUpdate) {
                    setIsUpdateAvailable(true);
                    setUpdateInfo(result);
                    setShowModal(true);
                } else {
                    setIsUpdateAvailable(false);
                }
            } else {
                // iOS: You can check via API for latest version
                // console.log('iOS update check — handled via App Store or API');
            }
        } catch (error) {
            // console.log('Update check error:', error);
        }
    };

    /** Start update */
    const handleUpdateNow = () => {
        if (Platform.OS === 'android' && updateInfo) {
            let updateOptions: StartUpdateOptions = {};

            if ((updateInfo as any)?.updatePriority >= HIGH_PRIORITY_UPDATE) {
                updateOptions = { updateType: IAUUpdateKind.IMMEDIATE };
            } else {
                updateOptions = { updateType: IAUUpdateKind.FLEXIBLE };
            }

            const listener = (event: StatusUpdateEvent) => {
                const status = event.status;
                switch (status) {
                    case 'DOWNLOADING':
                        if (event.bytesDownloaded && event.totalBytesToDownload) {
                            const percent = event.bytesDownloaded / event.totalBytesToDownload;
                            const downloadedMB = (event.bytesDownloaded / 1048576).toFixed(2);
                            const totalMB = (event.totalBytesToDownload / 1048576).toFixed(2);
                            setProgress(percent);
                            setDownloadMB(`${downloadedMB} / ${totalMB} MB`);
                        }
                        break;
                    case 'DOWNLOADED':
                        setProgress(1);
                        inAppUpdates.completeFlexibleUpdate();
                        break;
                    case 'INSTALLED':
                        inAppUpdates.removeStatusUpdateListener(listener);
                        break;
                    default:
                        // console.log('Update event:', event);
                }
            };

            inAppUpdates.addStatusUpdateListener(listener);
            inAppUpdates.startUpdate(updateOptions);
        } else {
            // iOS: simulate progress and redirect to App Store
            setProgress(0.3);
            setDownloadMB('Preparing update...');
            setTimeout(() => {
                setProgress(0.6);
                setDownloadMB('Redirecting to App Store...');
            }, 1000);
            setTimeout(() => {
                const iosAppId = '284882215'; // replace with your app ID
                Linking.openURL(`https://apps.apple.com/app/id${iosAppId}`);
            }, 2000);
        }
    };

    const handleUpdateLater = () => {
        setShowModal(false);
    };

    useEffect(() => {
        checkForUpdates();
    }, []);

    return (
        <UpdateContext.Provider
            value={{
                checkForUpdates,
                isUpdateAvailable,
                currentVersion,
                latestVersion: updateInfo?.storeVersion,
                progress,
                downloadMB,
            }}
        >
            {children}

            <ForceUpdateModal
                visible={showModal}
                storeUrl={
                    Platform.OS === 'android'
                        ? 'https://play.google.com/store/apps/details?id=com.yourapp'
                        : 'https://apps.apple.com/app/idYOUR_APP_ID'
                }
                currentVersion={currentVersion}
                latestVersion={updateInfo?.storeVersion ?? 'N/A'}
                progress={progress}
                downloadMB={downloadMB}
                onCancel={handleUpdateLater}
                onConfirm={handleUpdateNow}
                isDownloading={progress > 0 && progress < 1}
            />
        </UpdateContext.Provider>
    );
};
