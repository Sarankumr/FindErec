import React, { Key, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Platform,
  Text,
  Alert,
  Linking,
  PermissionsAndroid,
  Pressable,
  TextStyle,
  ViewStyle,
  StyleProp,
  NativeModules,
  AppState,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FontIcon from 'react-native-vector-icons/FontAwesome';
import Pdf from 'react-native-pdf';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import GradientBackground from '../../components/GradientBackground';
import { colors, fontSize } from '../../themes/theme';
import ToastComponent from '../../components/toast/ToastComponent';
import FileViewer from 'react-native-file-viewer';
import { TouchableWithoutFeedback } from 'react-native-gesture-handler';
import DeviceInfo from 'react-native-device-info'
import LottieView from 'lottie-react-native';
import { IMAGES } from '../../assets';
import { AndroidImportance } from '@notifee/react-native';
import PageBagroundAppFooter from '../../components/page-provider/page-baground-footer';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';



interface DownloadPDFProps {
  isVisible: boolean;
  isInvite?: boolean;
  PdfURL: string;
  downloadFileName?: string;
  onClose: () => void;
  isSchool?: boolean;
  token?: string | undefined;
  onTabActionOnPress?: (data: any) => void;
  buttonArray?: [{ id: number; title: string; onPress: () => void }];
  hasChildData?: boolean;
}

const DownloadPDF: React.FC<DownloadPDFProps> = ({
  token = '',
  isVisible = false,
  PdfURL = '',
  isInvite = false,
  isSchool = false,
  onClose = () => { },
  buttonArray = [],
  onTabActionOnPress = () => { },
  downloadFileName = 'eREC_Member_Card',
  hasChildData = false,
}) => {


  if (!isVisible) return null
  const [pdfKey, setPdfKey] = useState(0);
  const [onFindPDFurlStatus, setOnFindPDFurlStatus] = useState(false);
  const [findPDFurl, setFindPDFurl] = useState(PdfURL);
  const [hasError, setHasError] = useState(false);
  const [showPdf, setShowPdf] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [isAlertModal, setIsAlertModal] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [onSelectedTab, setOnSelectedTab] = useState(1);
  const [downloadedFilePath, setDownloadedFilePath] = useState('');
  const [downloadPercentage, setDownloadPercentage] = useState('');
  const [pdfPages, setPdfPages] = useState(0);
  const [pdfWidth, setPdfWidth] = useState(Dimensions.get('window').width * 0.93);
  const [pdfHeight, setPdfHeight] = useState(Dimensions.get('window').height * 0.7);
  const [applicationId, setApplicationId] = useState('com.finderec');
  const [onShareLoading, setOnShareLoading] = useState(false);
  const [onGetButtonObject, setOnGetButtonObject] = useState([])

  const isMountedRef = useRef(true);

  useEffect(() => {
    if (Platform.OS === 'android') {
      try {
        let id = '';
        if (NativeModules.RNDeviceInfo?.applicationId) {
          id = NativeModules.RNDeviceInfo.applicationId;
        } else if (NativeModules.BuildConfig?.APPLICATION_ID) {
          id = NativeModules.BuildConfig.APPLICATION_ID;
        } else {
          console.warn('No application ID found, using fallback');
        }
        if (id) {
          setApplicationId(id);
        }
      } catch (err) {
        console.error('Error retrieving application ID:', err);
      }
    }
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setPdfWidth(window.width * 0.93);
      setPdfHeight(window.height * 0.7);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    if (isVisible) {
      setPdfPages(0);
      setFindPDFurl(isSchool ? `${PdfURL}/single/0` : isInvite ? `${PdfURL}` : `${PdfURL}?type=member`);
      setPdfKey(prev => prev + 1);
      setOnFindPDFurlStatus(false);
      setBtnLoading(false);
      setHasError(false);
      setIsLoading(true);
      setOnShareLoading(false);
      setDownloadPercentage('');
      setDownloadedFilePath('');
    }
  }, [isVisible, PdfURL, isSchool]);

  useEffect(() => {

    const checkPdf = async () => {
      try {
        const checkPdfURL = isSchool ? `${PdfURL}/single/0` : isInvite ? `${PdfURL}` : `${PdfURL}?type=member`;
        console.log('@@@@  checkPdfURL =====>>>>>', checkPdfURL, PdfURL);

        const headers: Record<string, string> = {
          Accept: 'application/pdf',
          'Cache-Control': 'no-cache',
        };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetch(checkPdfURL, {
          method: 'HEAD',
          headers,
        });
        if (!response.ok) {
          throw new Error(`PDF not available: ${response.status} ${response.statusText}`);
        }
        const contentType = response.headers.get('content-type');
        if (!contentType?.includes('application/pdf')) {
          throw new Error('URL does not point to a valid PDF');
        }
        if (isMountedRef.current) {
          setHasError(false);
          setShowPdf(true);
        }
      } catch (error: any) {
        console.error('PDF check error:', error.message);
        if (isMountedRef.current) {
          setHasError(true);
          showToast(`Failed to load PDF: ${error.message}`, 'red');
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    };
    checkPdf();
  }, [isVisible, PdfURL]);

  useEffect(() => {
    if (isVisible) {
      setShowPdf(false);
      const timer = setTimeout(() => {
        if (isMountedRef.current) setShowPdf(true);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setShowPdf(false);
    }
  }, [isVisible]);

  useEffect(() => {
    if (isVisible) {
      if (isSchool) {
        setOnSelectedTab(1);
        setOnGetButtonObject(SchoolTabArray);
      } else {
        setOnSelectedTab(1);
        setOnGetButtonObject(TabArray);
      }
    }
  }, [isVisible, isSchool]);



  const TabArray = [
    { id: 1, title: 'Member', onPress: () => { }, key: 'member' },
    { id: 2, title: 'Child Member', onPress: () => { }, key: 'child' },
    { id: 3, title: 'Both', onPress: () => { }, key: 'all' },
  ];

  const SchoolTabArray = [
    { id: 1, title: 'School', onPress: () => { }, key: '/single/0' },
    { id: 2, title: 'All', onPress: () => { }, key: '' },
  ];


  const requestStoragePermission = async () => {
    if (Platform.OS !== 'android') return true;

    const apiLevel = parseInt(Platform.Version, 10);

    if (apiLevel >= 33) {
      try {
        const permissions = [
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
         
        ];
        const granted = await PermissionsAndroid.requestMultiple(permissions);
        return Object.values(granted).every(
          (status) => status === PermissionsAndroid.RESULTS.GRANTED
        );
      } catch (err) {
        console.error('Permission request error:', err);
        return false;
      }
    } else if (apiLevel >= 23) {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'This app needs access to your storage to download files.',
            buttonPositive: 'OK',
            buttonNegative: 'Cancel',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.error('Permission request error:', err);
        return false;
      }
    }
    return true;
  };



  const validatePdfFile = async (filePath: string) => {
    try {
      const stats = await RNFS.stat(filePath);
      if (!stats || stats.size === 0) return false;

      // Read first few characters of the file
      const fileContent = await RNFS.readFile(filePath, 'ascii');

      return fileContent.startsWith('%PDF');
    } catch (err) {
      console.error('PDF validation error:', err);
      return false;
    }
  };

  const actualDownload = async () => {
    if (!isMountedRef.current) return;

    try {
      if (!findPDFurl || !findPDFurl.startsWith('http')) {
        throw new Error('Invalid or missing PDF URL');
      }

      const safeFileName = (isSchool ? 'School_Authorization_form' : downloadFileName)
        .replace(/[^a-z0-9]/gi, '_')
        .toLowerCase();
      const fileName = `${safeFileName}_${Date.now()}.pdf`;

      let filePath;
      let dirToSave;

      if (Platform.OS === 'android') {
        // ✅ ANDROID → Downloads/eREC Documents
        dirToSave = `${RNFS.DownloadDirectoryPath}/eREC Documents`;
        await RNFS.mkdir(dirToSave);
        filePath = `${dirToSave}/${fileName}`;
      } else {
        // ✅ iOS → App sandbox (not visible in Files until exported)
        dirToSave = RNFS.DocumentDirectoryPath;
        filePath = `${dirToSave}/${fileName}`;
      }

      setBtnLoading(true);
      setDownloadPercentage('0%');

      const headers = {
        Accept: 'application/pdf',
        'Cache-Control': 'no-cache',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const response = await RNFS.downloadFile({
        fromUrl: findPDFurl,
        toFile: filePath,
        headers,
        progress: (res) => {
          const percent = Math.floor((res.bytesWritten / res.contentLength) * 100);
          if (isMountedRef.current) {
            setDownloadPercentage(`${percent}%`);
          }
        },
        connectionTimeout: 30000,
        readTimeout: 30000,
      }).promise;

      if (response.statusCode !== 200) {
        throw new Error(`Download failed with status ${response.statusCode}`);
      }

      const fileExists = await RNFS.exists(filePath);
      if (!fileExists) throw new Error('Downloaded file not found');

      if (isMountedRef.current) {
        setDownloadedFilePath(filePath);
        setBtnLoading(false);
        setDownloadPercentage('');


        if (Platform.OS === 'ios') {
          // 🚀 Force “Save to Files” option
          await Share.open({
            url: `file://${filePath}`,
            type: 'application/pdf',
            filename: fileName,
            saveToFiles: true,
            failOnCancel: false,
          });
        }

        showToast('Download complete', '#14AE5C');
      }
    } catch (e: any) {
      if (isMountedRef.current) {
        setBtnLoading(false);
        setDownloadPercentage('');
        showToast(e.message || 'Download failed', 'red');
      }
      console.error('Download error:', e.message);
    }
  };


  const handleDownload = async () => {
    if (!isMountedRef.current) return;
    try {
      await actualDownload();
    } catch (err: any) {
      console.error('Handle download error:', err);
      if (isMountedRef.current) {
        showToast(err.message || 'Download failed', 'red');
        setBtnLoading(false);
        setDownloadPercentage('');
      }
    }
  };

  const getPermission = async () => {
    try {
      if (Platform.OS === 'android' && parseInt(Platform.Version, 10) < 29) {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          console.warn('Download aborted due to missing permissions');
          showToast('Storage permission required', 'red');
          return;
        }
      }
      await handleDownload();
    } catch (err) {
      console.error('Get permission error:', err);
      if (isMountedRef.current) {
        showToast('Failed to process permission', 'red');
      }
    }
  };

  const handleShare = async () => {
    let tempFilePath = '';
    let shareInProgress = false;

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active' && shareInProgress) {
        showToast('PDF shared successfully', '#14AE5C');
        shareInProgress = false;
        setOnShareLoading(false);
        subscription.remove();
      }
    });

    try {
      setOnShareLoading(true);
      shareInProgress = true;
      const safeFileName = downloadFileName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const fileName = `${safeFileName}_${Date.now()}.pdf`;
      tempFilePath = `${RNFS.TemporaryDirectoryPath}/${fileName}`;

      const headers: Record<string, string> = {
        Accept: 'application/pdf',
        'Cache-Control': 'no-cache',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      // Triggering toast("@@@@@@ download headers ===>>>>>>", headers, findPDFurl);

      const response = await RNFS.downloadFile({
        fromUrl: findPDFurl,
        toFile: tempFilePath,
        headers,
        cacheable: true,
      }).promise;
      // Triggering toast("@@@@@@ downloadFile headers ===>>>>>>", response);

      if (response.statusCode !== 200) {
        throw new Error(`Download failed with status ${response.statusCode}`);
      }

      const fileExists = await RNFS.exists(tempFilePath);
      if (!fileExists) {
        throw new Error('Downloaded file not found');
      }

      const isValid = await validatePdfFile(tempFilePath);
      if (!isValid) {
        await RNFS.unlink(tempFilePath).catch((err) =>
          console.warn('Failed to delete invalid file:', err),
        );
        throw new Error('Downloaded file is not a valid PDF');
      }

      const shareOptions = {
        url: `file://${tempFilePath}`,
        type: 'application/pdf',
        failOnCancel: false,
        filename: fileName,
      };


      await Share.open(shareOptions);
      if (Platform.OS === 'ios' || !shareInProgress) {
        showToast('PDF shared successfully', '#14AE5C');
        shareInProgress = false;
        subscription.remove();
      }
    } catch (err: any) {
      console.error('Share error:', err.message);
      shareInProgress = false;
      subscription.remove();
      if (err.message !== 'User did not share' && err.message !== 'Activity cancelled') {
        showToast(`Failed to share PDF: ${err.message}`, 'red');
      }
    } finally {
      setOnShareLoading(false);
      setTimeout(() => {
        if (tempFilePath) {
          RNFS.unlink(tempFilePath).catch((err) =>
            console.warn('Failed to delete temp file:', err),
          );
        }
      }, 5000);
    }
  };


  const onHandlePdfViewer = async (filePath: string) => {
    try {
      // Triggering toast('Attempting to open PDF:', filePath);
      const fileExists = await RNFS.exists(filePath);
      // Triggering toast('File exists:', fileExists);
      if (!fileExists) {
        showToast('PDF file not found', 'red');
        return;
      }

      const isValid = await validatePdfFile(filePath);
      // Triggering toast('File is valid PDF:', isValid);
      if (!isValid) {
        showToast('Invalid PDF file', 'red');
        return;
      }

      const uri = filePath.startsWith('file://') ? filePath : `file://${filePath}`;
      // Triggering toast('Opening URI:', uri);

      try {
        await FileViewer.open(uri, {
          showOpenWithDialog: true,
          displayName: downloadFileName,
          onDismiss: () => {
            // Triggering toast('PDF viewer dismissed');
          },
        });
        showToast('PDF opened successfully', '#14AE5C');
      } catch (viewerError) {
        console.warn('FileViewer failed:', viewerError);
        try {
          const supported = await Linking.canOpenURL(uri);
          if (supported) {
            await Linking.openURL(uri);
            showToast('PDF opened successfully', '#14AE5C');
          } else {
            console.warn('No app can open the PDF, attempting to share');
            await Share.open({
              url: uri,
              type: 'application/pdf',
              filename: downloadFileName,
            });
            showToast('PDF shared successfully', '#14AE5C');
          }
        } catch (shareError) {
          console.error('Share/Linking error:', shareError);
          showToast('No PDF viewer found. Please install a PDF viewer (e.g., Adobe Acrobat).', 'red');
          Alert.alert(
            'Open PDF',
            'Unable to open the PDF. Please install a PDF viewer or share to another app.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Share',
                onPress: async () => {
                  try {
                    await Share.open({
                      url: uri,
                      type: 'application/pdf',
                      filename: downloadFileName,
                    });
                    showToast('Shared successfully', '#14AE5C');
                  } catch (err) {
                    console.error('Share error:', err);
                    showToast('Failed to share PDF', 'red');
                  }
                },
              },
              {
                text: 'Install Viewer',
                onPress: () => {
                  const storeUrl = Platform.OS === 'ios'
                    ? 'https://apps.apple.com/us/app/adobe-acrobat-reader/id469337564'
                    : 'market://details?id=com.adobe.reader';
                  Linking.openURL(storeUrl).catch(err => console.warn('Failed to open store:', err));
                },
              },
            ],
          );
        }
      }
    } catch (error) {
      console.error('File open error:', error);
      showToast('Failed to open PDF', 'red');
    } finally {
      setIsAlertModal(false);
    }
  };

  const showToast = (message: string, bgColor: string) => {
    if (isMountedRef.current) {
      // Triggering toast('Triggering toast:', { message, bgColor });
      setToastMessage(message);
      setCustomBgColor(bgColor);
      setToastVisible(true);
      setTimeout(() => {
        if (isMountedRef.current) {
          setToastVisible(false);
        }
      }, 3000);
    }
  };

  const checkIfPdfExists = async (url: string): Promise<boolean> => {
    try {
      const response = await fetch(url, {
        method: 'HEAD',
        headers: {
          Authorization: `Bearer ${token}`, // 🔐 Add this
        },
        timeout: 5000,
      });
      // console.log('response.status', response);
      if (response.status === 200) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Check PDF exists error:', error);
      showToast('Failed to check PDF availability', 'red');
      return false;
    }
  };

  const handlePdfLoadComplete = (numberOfPages: number) => {
    setTimeout(() => setIsLoading(false), 1500);
    setHasError(false);
  };

  const handlePdfError = (error: any) => {
    console.error('PDF error:', error);
    setHasError(true);
    setIsLoading(false);
    showToast('Failed to load PDF', 'red');
  };

  const onTabSeleted = (item: any) => {
    // Triggering toast('Tab selected:', item);
    setOnSelectedTab(item.id);
    // Triggering toast('Updated onSelectedTab:', item.id);
    try {
      onTabActionOnPress(item);
    } catch (error) {
      console.error('Error in onTabActionOnPress:', error);
    }
    const updatedUrl = isSchool
      ? `${PdfURL}${item.key}`
      : `${PdfURL}?type=${item.key}&page=0`;
    // Triggering toast('Updated PDF URL:', updatedUrl);
    console.log('url', updatedUrl)
    setFindPDFurl(updatedUrl);
    setPdfKey(prev => prev + 1);
    setIsLoading(true);
    setPdfPages(0);
    setOnFindPDFurlStatus(false);
    // console.log('onTabSeleted called with item:', updatedUrl);
  };

  const onHandlePdfPageChange = async (direction: 'next' | 'prev') => {
    if (isLoading) return;
    // Triggering toast('Navigating page:', { direction, currentPage: pdfPages });
    setIsLoading(true);

    const newPage = direction === 'next' ? pdfPages + 1 : pdfPages > 0 ? pdfPages - 1 : 0;
    const newUrl = isSchool ? `${PdfURL}/single/${newPage}` : `${PdfURL}?type=${TabArray[onSelectedTab - 1].key}&page=${newPage}`;
    // Triggering toast('Checking new URL:', newUrl);

    try {
      const exists = await checkIfPdfExists(newUrl);
      // console.log('exists', exists);
      if (!exists) {
        // Triggering toast('No more pages at:', newUrl);
        setIsLoading(false);
        showToast(direction === 'next' ? 'No more pages!' : 'Already at first page!', 'red');
        return;
      }
      setFindPDFurl(newUrl);
      setPdfKey(prev => prev + 1);
      setPdfPages(newPage);
      setOnFindPDFurlStatus(false);
      setIsLoading(false);

      if (!isSchool) {
        const currentTab = TabArray.find(tab => tab.key === newUrl.split('type=')[1]?.split('&')[0]) || TabArray[0];
        setOnSelectedTab(currentTab.id);
      }
    } catch (error) {
      console.error('Page navigation error:', error);
      setOnFindPDFurlStatus(true);
      setIsLoading(false);
      showToast('Failed to load page', 'red');
    }
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <PageBackgroundProvider
        showHeader
        hideBackIcone={{ isVisible: true, onPress: onClose }}
        title={isSchool ? 'School Authorization Form' : isInvite ? 'Download Invitation' : 'Download Member Card'}
      >
        <View style={styles.container}>
          {/* <View style={styles.headerContainer}>
            <TouchableOpacity onPress={onClose}>
              <Icon name="arrow-back" size={25} color={colors.primary} />
            </TouchableOpacity>
            <Text style={styles.title}>{isSchool ? 'School Authorization Form' : isInvite ? 'Download Invitation' : 'Download Member Card'}</Text>
          </View> */}
          {!isInvite && (
            <View style={styles.mainTabContainer}>
              {onGetButtonObject.map((item: any, index: number) => {
                const isLast = index === onGetButtonObject.length - 1;
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.tabBtnContainer}
                    onPress={() => { onTabSeleted(item); }}
                    disabled={item.disabled}
                  >
                    <Text style={styles.tabBtnTextStyle(item.id === onSelectedTab)}>{item.title}</Text>
                    {!isLast && <Text style={{ color: '#000' }}>{'       '}/</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
          <View style={[styles.pdfContainer, { height: pdfHeight }]}>
            {hasError ? (
              <View style={styles.errorContainer}>
                <Icon name="alert-circle" size={60} color="#FF3B30" />
                <Text style={styles.errorText}>Failed to load PDF!</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => {
                    setHasError(false);
                    setIsLoading(true);
                    setPdfKey(prev => prev + 1);
                  }}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : onSelectedTab === 2 && !hasChildData && !isSchool ? (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>No Children available</Text>
              </View>
            ) : (

              <>
                {isLoading && (
                  <View style={styles.loadingContainer}>
                    {/* <ActivityIndicator size="large" color={colors.primary} /> */}
                    <LottieView
                      source={IMAGES.LoadingSpinner}
                      style={{ width: 50, height: 50, marginBottom: 5 }}
                      autoPlay
                      loop
                    />
                    <Text style={styles.loadingText}>PDF is Loading, Please wait...</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  {showPdf && (
                    <Pdf
                      key={`${pdfKey}-${findPDFurl}`}
                      source={{
                        uri: findPDFurl,
                        cache: false,
                        headers: {
                          Accept: 'application/pdf',
                          'User-Agent': 'Mozilla/5.0',
                          'Cache-Control': 'no-cache',
                          Authorization: `Bearer ${token}`
                        },
                      }}
                      style={[styles.pdf, { width: pdfWidth }]}
                      onLoadComplete={handlePdfLoadComplete}
                      onError={handlePdfError}
                      onPageChanged={(page, numberOfPages) => {
                        setTimeout(() => setIsLoading(false), 500);
                      }}
                      enablePaging={true}
                      trustAllCerts={Platform.OS === 'android' ? false : true}
                      fitPolicy={0}
                      minScale={0.5}
                      maxScale={3}
                      enableAnnotationRendering={true}
                    />
                  )}
                </View>

                {isSchool && onSelectedTab === 1 && (
                  <View style={styles.pdfPageContainer}>
                    <View>
                      <Pressable
                        disabled={pdfPages === 0 || isLoading}
                        style={styles.nextBtnContainerSty(pdfPages === 0 || isLoading)}
                        onPress={() => onHandlePdfPageChange('prev')}
                      >
                        <Icon name="chevron-back" size={25} color={colors.primary} />
                        <Text style={styles.nextBtnTextStyle}>Previous</Text>
                      </Pressable>
                    </View>
                    <View>
                      <Pressable
                        disabled={isLoading}
                        style={styles.nextBtnContainerSty(isLoading)}
                        onPress={() => onHandlePdfPageChange('next')}
                      >
                        <Text style={styles.nextBtnTextStyle}>Next</Text>
                        <Icon name="chevron-forward" size={25} color={colors.primary} />
                      </Pressable>
                    </View>
                  </View>
                )}
              </>
            )}
          </View>


          {!(onSelectedTab === 2 && !hasChildData && !isSchool) && (
            <View style={styles.mainBtnContainer}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleShare}
                disabled={onShareLoading || hasError}
                style={[styles.shareBtnContainer, (onShareLoading || hasError) && styles.disabledButton]}
              >
                <View style={styles.buttonContent}>
                  {onShareLoading ? (
                    <View style={styles.buttonContent}>
                      <ActivityIndicator color={colors.white} size={20} />
                    </View>
                  ) : (
                    <Icon name="share-social-outline" size={20} color={colors.white} />
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={getPermission}
                disabled={btnLoading || hasError || downloadPercentage !== ''}
                style={[styles.downloadButton, (btnLoading || hasError || downloadPercentage !== '') && styles.disabledButton]}
              >
                {btnLoading ? (
                  <View style={styles.buttonContent}>
                    <ActivityIndicator color={colors.white} size={20} />
                    {downloadPercentage && (
                      <Text style={styles.downloadPercentageTextStyle}>{downloadPercentage}</Text>
                    )}
                  </View>
                ) : (
                  <View style={styles.buttonContent}>
                    <Icon name="download-outline" size={20} color={colors.white} />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        {toastVisible && (
          <ToastComponent
            bgColor={customBgColor}
            icon1="checkmark-circle-outline"
            icon2="close"
            message={toastMessage}
            visible={toastVisible}
            onClose={() => setToastVisible(false)}
          />
        )}

        {isAlertModal && (
          <View style={styles.alertConatinerStyle}>
            <View style={styles.alertCardStyle}>
              <View style={styles.closeIconeContStyle}>
                <Pressable onPress={() => setIsAlertModal(false)}>
                  <Icon name="close-circle" size={25} color="#000" />
                </Pressable>
              </View>
              <View style={styles.alertMoadalDownloadIconCont}>
                <FontIcon name="file-pdf-o" size={50} color={colors.primary} />
              </View>
              <Text style={styles.downloadTitleTextStyle}>Download Complete!</Text>
              <Text style={styles.downloadDescTextStyle}>Would you like to open the PDF file?</Text>

              <View style={styles.alertModalBtnContainer}>
                <View style={{ flex: 0.8, flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Pressable onPress={() => onHandlePdfViewer(downloadedFilePath)}>
                    <Text style={styles.alertOpenBtnTextStyle}>Open</Text>
                  </Pressable>
                  <Pressable onPress={() => setIsAlertModal(false)}>
                    <Text style={styles.alertCancelBtnTextStyle}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        )}
      </PageBackgroundProvider>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingTop: 16,
    marginHorizontal: 16,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 16,
    color: '#000',
  },
  pdfContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 0,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    overflow: 'hidden',
  },
  pdf: {
    flex: 1,
    width: '100%',
  },
  loadingContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
    zIndex: 10,
  },
  loadingText: {
    fontWeight: 'bold',
    fontSize: fontSize.lgPlus,
    marginTop: 10,
    color: '#666',
    fontStyle: 'italic',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 10,
    color: '#FF3B30',
    fontSize: 18,
    fontStyle: 'italic',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 25,
    backgroundColor: 'blue',
    borderRadius: 5,
  },
  retryButtonText: {
    fontSize: 17,
    color: 'white',
    fontWeight: 'bold',
  },
  downloadButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabledButton: {
    backgroundColor: '#A7A7A7',
  },
  downloadPercentageTextStyle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  mainBtnContainer: {
    position: 'absolute',
    bottom: 20,
    right: 10,
    gap: 10,
    flexDirection: 'row',
  },
  shareBtnContainer: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  pdfPageContainer: {
    position: 'absolute',
    bottom: '17%',
    right: 0,
    left: 0,
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 10,
  },
  alertConatinerStyle: {
    flex: 1,
    display: 'flex',
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999999,
    right: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    height: Dimensions.get('screen').height,
    width: Dimensions.get('screen').width,
  },
  alertCardStyle: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 15,
    marginTop: '-40%',
    width: Dimensions.get('screen').width * 0.9,
  },
  closeIconeContStyle: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  downloadTitleTextStyle: {
    fontSize: fontSize.xl,
    color: colors.black,
    textAlign: 'center',
    margin: 10,
    fontWeight: 'bold',
  },
  downloadDescTextStyle: {
    fontSize: fontSize.lg,
    color: colors.black,
    textAlign: 'center',
    fontWeight: '400',
  },
  alertModalBtnContainer: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-around',
    marginVertical: 10,
    marginTop: 20,
  },
  alertMoadalDownloadIconCont: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  alertOpenBtnTextStyle: {
    fontSize: fontSize.xl,
    color: 'blue',
    textAlign: 'left',
    fontWeight: '500',
    marginHorizontal: 10,
  },
  alertCancelBtnTextStyle: {
    fontSize: fontSize.xl,
    color: 'red',
    textAlign: 'right',
    fontWeight: '500',
  },
  tabBtnContainer: {
    marginBottom: 15,
    borderRadius: 5,
    flexDirection: 'row',
    paddingVertical: 5,
  },
  activeTab: {
    // backgroundColor: colors.primary + '20',
  },
  mainTabContainer: {
    flexDirection: 'row',
    gap: 15,
    marginHorizontal: 5,
  },
  tabBtnTextStyle: (isSelected: boolean): TextStyle => ({
    fontSize: fontSize.md,
    fontWeight: isSelected ? '700' : '500',
    textDecorationLine: isSelected ? 'underline' : 'none',
    color: isSelected ? colors.primary : '#000',
  }),
  nextBtnTextStyle: {
    fontSize: fontSize.lg,
    fontWeight: '500',
    textDecorationLine: 'underline',
    color: colors.primary,
  },
  buttonContent: {
    flexDirection: 'row',
    gap: 5,
  },
  nextBtnContainerSty: (disabled: boolean) => ({
    opacity: disabled ? 0.5 : 1,
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    alignItems: 'center',
  } as StyleProp<ViewStyle>),
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  noDataText: {
    color: '#FF3B30', // Red color for visibility
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  disabledTab: {
    opacity: 0.5, // Visually indicate disabled tabs
  },
});

export default DownloadPDF;