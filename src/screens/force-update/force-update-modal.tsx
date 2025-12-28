import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import CustomBottomSheet from '../../components/CustomSheet';
import { colors, fontSize } from '../../themes/theme';
import { ANIMATION_CONSTANT } from '../../assets';
import ForceUpdateFooter from './force-update-footer';

interface ForceUpdateModalProps {
  visible: boolean;
  onClose?: () => void;
  storeUrl: string;
  currentVersion?: string;
  latestVersion?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  /** Pass the current download progress (0 → 1) */
  progress?: number | null;
  /** Optional: show download state */
  isDownloading?: boolean;
  downloadMB?: any;
  loading?: boolean;
};

interface UpdateEnhancProps { point: string; description: string; };


const ForceUpdateModal: React.FC<ForceUpdateModalProps> = ({
  loading = false,
  visible,
  onClose,
  storeUrl,
  progress = null,
  isDownloading = false,
  currentVersion,
  latestVersion,
  onConfirm = () => { },
  onCancel = () => { },
}) => {




  const UpdateEnhancements: any[] = [];
  return (
    <CustomBottomSheet
      modalVisible={visible}
      onClose={() => onClose?.()}
      isBackdropIconClosed={false}
      closeOnPressMask={false}
      sheetFooter={!loading && (<ForceUpdateFooter onConfirm={onConfirm} onCancel={onCancel} isDownloading progress={progress} />)}
    >
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingSpinnerContainerStyle}>
             <LottieView
                source={ANIMATION_CONSTANT.loadingSpinner}
                autoPlay
                loop
                style={styles.loadingSpinnerStyle}
              />
              <Text style={styles.loadingTextContentSty}>Hang tight! We’re checking for the latest version of your app...</Text>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <View style={styles.headerContainer}>
              <Text style={styles.title}>Update Required</Text>
            </View>

            <View style={styles.contentContainer}>
              <LottieView
                source={ANIMATION_CONSTANT.appUpdate}
                autoPlay
                loop
                style={styles.lottieStyle}
              />
              <Text style={styles.message}>
                A new version of the app is available. Please update to continue using the app.
              </Text>

              {currentVersion && latestVersion && (
                <Text style={styles.versionText}>
                  Current: <Text style={styles.versionHighlight}>{currentVersion}</Text> → New:{' '}
                  <Text style={styles.versionHighlight}>{latestVersion}</Text>
                </Text>
              )}
            </View>

            {Array.isArray(UpdateEnhancements) && UpdateEnhancements.length > 0 ? (
              <View style={{ marginTop: 10 }}>
                {UpdateEnhancements.map((item, index) => {
                  return (
                    <View key={index} style={styles.UpdateEnhanContainer}>
                      <Text style={styles.UpdateEnhanPointerTextStyle}>✦</Text>
                      <Text style={styles.updateEnhancementTextStyle}>
                        <Text style={{ color: colors.primary, fontWeight: '600' }}>{item.point}{' '}</Text>
                        {item?.description ?? ''}</Text>
                    </View>
                  )
                })}
              </View>
            ) : null}
          </View>)}
      </View>
    </CustomBottomSheet>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    marginBottom: 30,
    justifyContent: 'space-between',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  title: {
    fontSize: 23,
    fontWeight: '700',
    color: colors.primary,
  },
  contentContainer: {
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    color: colors.textPrimary,
    fontSize: 16,
    marginVertical: 15,
    fontWeight: '500',
  },
  versionText: {
    color: colors.black_light2a,
    fontWeight: '600',
    fontSize: 16,
    marginTop: 4,
  },
  versionHighlight: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold',
  },
  lottieStyle: {
    width: 200,
    height: 200,
  },
  buttonRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
    marginTop: 20,
  },
  laterButton: {
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: colors.black_light,
  },
  updateButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  progressSection: {
    flex: 1,
    marginBottom: 10
  },
  progressText: {
    textAlign: 'center',
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: 10,
    fontWeight: '600',
    // position: 'absolute',
    // top: 0,
    // bottom: 0,
    // right: 0,
    // left: 0
    // flex: 1
  },
  progressBar: {
    height: 10,
    borderRadius: 10,
  },
  updateEnhancementTextStyle: {
    fontSize: 13,
    color: colors.black
  },
  UpdateEnhanContainer: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 8,
  },
  UpdateEnhanPointerTextStyle: {
    fontSize: 20,
    // top: 2,
    color: colors.primary
  },
  footerContainerStyle: {
    // marginHorizontal: 20,
    // marginBottom: 10
  },
  flexItem: {
    flex: 1,
  },
  loadingSpinnerStyle:{
    height: 55,
    width: 55
  },
  loadingSpinnerContainerStyle: {
     flex: 1,
     height: 200,
     justifyContent: 'center',
     alignItems: 'center'
  },
  loadingTextContentSty:{
    fontSize: fontSize.lgPlus,
    color: colors.black,
    fontWeight: '600',
    marginTop: 15,
    textAlign: 'center'
  }
});

export default memo(ForceUpdateModal);
