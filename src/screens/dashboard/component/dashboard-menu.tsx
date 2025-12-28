import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "../../../themes/theme";
import { Icon } from "react-native-elements";

type IconName =
    | 'bars'
    | "account-outline"
    | "account-group-outline"
    | "account-supervisor-outline"
    | "alert-circle-outline"
    | "account-multiple"
    | "account-circle-outline"
    | "school";

export declare type IconType = 'material' | 'material-community' | 'simple-line-icon' | 'zocial' | 'font-awesome' | 'octicon' | 'ionicon' | 'foundation' | 'evilicon' | 'entypo' | 'antdesign' | 'font-awesome-5';

export type PermmissionTypeProps = 'AccountSummaryGroup' | 'Memberships' | 'General' | 'GroupUsers' | 'Administrators' | 'eRecAdminProfile' | 'AccessGroup' | 'CustomList' | 'School';

export interface MenuItem {
    id: number;
    label: string;
    icon: IconName;
    iconType?: IconType;
    isVisible?: boolean;
    permmission: PermmissionTypeProps;
    onPress?: (data: MenuItem) => void;
}

interface DashboardMenuProps {
    menuItems: MenuItem[];
    onSelectedMenuAction: (data: MenuItem) => void
}


const DashboardMenu: React.FC<DashboardMenuProps> = ({
    menuItems = [],
    onSelectedMenuAction = () => { }
}) => {
    return (
        <View style={styles.container}>
            {menuItems.map((item, index) => {
                if (!item.isVisible) return null;
                return (
                    <TouchableOpacity
                        key={index * 100}
                        style={styles.card}
                        onPress={() => {
                            item?.onPress?.(item);
                            onSelectedMenuAction?.(item);
                        }}
                    >
                        <Icon name={item.icon} type={item.iconType ?? 'material-community'} size={40} color={colors.primary} />
                        <Text style={styles.label}>{item.label}</Text>
                    </TouchableOpacity>
                )
            }
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 12,
    },
    card: {
        width: '30%',
        aspectRatio: 1,
        backgroundColor: '#fff',
        borderRadius: 10,
        marginVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        elevation: 2,
    },
    label: {
        marginTop: 5,
        textAlign: 'center',
        fontSize: 13,
        fontWeight: '600',
        color: '#000',
    },
});

export default DashboardMenu;
