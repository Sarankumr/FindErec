import React from "react";
import { Image, StyleSheet, View, Text, TouchableOpacity, ViewStyle, TextStyle } from "react-native";
import { Icon } from "react-native-elements";
import CustomText from "../../../components/CustomText";
import { colors, fontSize } from "../../../themes/theme";
import {
    Birthday,
    EmailAddress,
    InstantMessageAddress,
    PhoneNumber,
    PostalAddress,
    UrlAddress,
} from "../data-type";
import { Contact } from "react-native-contacts/type";



interface ContactCardProps {
    data?: {
        recordID: string;
        backTitle: string;
        company: string | null;
        emailAddresses: EmailAddress[];
        displayName: string;
        familyName: string;
        givenName: string;
        middleName: string;
        jobTitle: string;
        phoneNumbers: PhoneNumber[];
        hasThumbnail: boolean;
        thumbnailPath: string;
        isStarred: boolean;
        postalAddresses: PostalAddress[];
        prefix: string;
        suffix: string;
        department: string;
        birthday: Birthday;
        imAddresses: InstantMessageAddress[];
        urlAddresses: UrlAddress[];
        note: string;
    };
    onSlectSecondaryContact?: (data: Contact, value: string) => void;
}

interface ContactDetailsCardProps {
    title: string;
    data?: any[];
    type?: "postal" | "default" | "mobile" | "email";
    onSlectSecondaryContact?: (data: Contact, value: string) => void;
}

const ContactDetailsCard: React.FC<ContactDetailsCardProps> = ({ title, data, type = "default", onSlectSecondaryContact }) => {
    if (!data || !Array.isArray(data) || data.length === 0) return null;
    return (
        // @ts-ignore
        <View style={styles.secondaryMainContainer(data.length > 0)}>
            <Text style={styles.secondaryContactTitle}>{title}</Text>
            {data.map((item, index) => {
                let label = item.label ?? "";
                let value = "";

                if (type === "postal") {
                    value = [item.street, item.city, item.state || item.region, item.postCode, item.country]
                        .filter(Boolean)
                        .join(", ");
                } else if ("email" in item) {
                    value = item.email;
                } else if ("number" in item) {
                    value = item.number;
                } else if ("url" in item) {
                    value = item.url;
                } else if ("username" in item && "service" in item) {
                    value = `${item.username} (${item.service})`;
                }

                return (
                    <View key={index} style={styles.secondaryContactContainer}>
                        <View style={{ flex: 0.5 }}>
                            <CustomText
                                text={`${label || "Info"}:`}
                                color={colors.black}
                                fontSize={fontSize.base}
                                style={styles.secondaryContactLabel}
                            />
                        </View>
                        <View style={{ flex: type === "mobile" ? 1 : 1.5 }}>
                            <Text style={styles.valueTextStyle(type)}>{value}</Text>
                        </View>
                        {type === "mobile" && (
                            <View style={{ flex: 0.5, alignItems: 'flex-end' }}>
                                <TouchableOpacity onPress={() => onSlectSecondaryContact(item, value)}>
                                    <Text style={styles.selectTextColor}>Select</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                );
            })}
        </View>
    );
};


const ContactCard: React.FC<ContactCardProps> = ({
    data,
    onSlectSecondaryContact = () => { }
}) => {
    const [toggle, setToggle] = React.useState(false);

    const fullName =
        data?.displayName ??
        [data?.givenName, data?.middleName, data?.familyName].filter(Boolean).join(" ");

    const renderDetailItem = (label: string, value?: string) => {
        if (!value) return null;
        return (
            // @ts-ignore
            <View style={styles.secondaryMainContainer(true)}>
                <Text style={styles.secondaryContactTitle}>{label}</Text>
                <View style={styles.secondaryContactContainer}>
                    <View style={{ flex: 0.5 }}>
                        <CustomText
                            text={`${label}:`}
                            color={colors.black}
                            fontSize={fontSize.base}
                            style={styles.secondaryContactLabel}
                        />
                    </View>
                    <View style={{ flex: 1.5 }}>
                        <CustomText text={value} color={colors.black} fontSize={fontSize.base} />
                    </View>
                </View>
            </View>
        );
    };

    const number = data?.phoneNumbers?.[0]?.number?.trim() || "";
    const isDisabled = !number.startsWith("+");
    return (
        <View style={styles.mainCardContainer(toggle, isDisabled)}>
            <View style={styles.container(toggle, isDisabled)}>
                <View>
                    {data?.thumbnailPath ? (
                        <Image source={{ uri: data.thumbnailPath }} style={styles.imageStyle} />
                    ) : (
                        <View style={styles.nameContStyle}>
                            <Text style={styles.nameFirstLetterStyle}>
                                {fullName[0].toUpperCase() ?? "N/A"}
                            </Text>
                        </View>
                    )}
                </View>

                <View style={styles.contentContainer}>
                    <CustomText
                        text={fullName}
                        color={colors.black}
                        fontSize={fontSize.xl}
                        fontWeight="500"
                    />
                    <CustomText
                        text={data?.phoneNumbers?.[0]?.number || ""}
                        color={"gray"}
                        fontSize={fontSize.base}
                    />
                </View>

                {data?.phoneNumbers?.[0]?.number &&
                    !data.phoneNumbers[0].number.startsWith('+') && (
                        <View>
                            <Icon
                                name="warning-outline"
                                type="ionicon"
                                size={25}
                                color={colors.error}
                            />
                        </View>
                    )}
                {/* <View style={styles.iconContainer}>
                    <TouchableOpacity onPress={() => setToggle(!toggle)} style={{ padding: 5 }}>
                        <Icon
                            name={toggle ? "chevron-up-circle-outline" : "chevron-down-circle-outline"}
                            type={"ionicon"}
                            size={25}
                            color={colors.black_light2a}
                        />
                    </TouchableOpacity>
                </View> */}

            </View>

            {toggle && (
                // @ts-ignore
                <View style={styles.secondaryMainContainer(false)}>
                    {/* Simple Fields */}
                    {/* @ts-ignore */}
                    {renderDetailItem("Company", data?.company)}
                    {renderDetailItem("Job Title", data?.jobTitle)}
                    {renderDetailItem("Department", data?.department)}
                    {renderDetailItem("Prefix", data?.prefix)}
                    {renderDetailItem("Suffix", data?.suffix)}
                    {renderDetailItem("Note", data?.note)}

                    {data?.birthday?.year &&
                        (
                            <View>
                                {renderDetailItem(
                                    "Birthday",
                                    `${data?.birthday?.day}/${data?.birthday?.month}/${data?.birthday?.year}`
                                )}
                            </View>
                        )
                    }

                    {/* Grouped Details */}
                    <ContactDetailsCard title={"Phone Numbers"} data={data?.phoneNumbers} type="mobile" onSlectSecondaryContact={onSlectSecondaryContact} />
                    <ContactDetailsCard title={"Email Addresses"} data={data?.emailAddresses} type="email" />
                    <ContactDetailsCard title={"Instant Messaging"} data={data?.imAddresses} />
                    <ContactDetailsCard title={"Postal Addresses"} data={data?.postalAddresses} type="postal" />
                    <ContactDetailsCard title={"Websites"} data={data?.urlAddresses} />
                </View>
            )}
            {isDisabled && (
                <Text style={styles.errorContactText}>
                    * This contact cannot be selected because it does not have a valid phone number with the country code (starting with '+').
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    mainCardContainer: (isExpanded: boolean, isDisabled: boolean): ViewStyle => ({
        paddingVertical: 5,
        borderBottomWidth: 1,
        backgroundColor: "#fff",
        opacity: isDisabled ? 0.8 : 1,
        borderBottomColor: isExpanded ? "transparent" : "gray",
    }),
    // @ts-ignore
    container: (isExpanded: boolean, isDisabled: boolean): ViewStyle => ({
        flexDirection: "row",
        gap: 10,
        paddingVertical: 5,
        paddingHorizontal: 10,
    }),
    imageStyle: {
        height: 70,
        width: 70,
        resizeMode: "stretch",
        borderRadius: 100,
    },
    contentContainer: {
        flex: 1,
        gap: 5,
        justifyContent: "center",
    },
    nameContStyle: {
        height: 70,
        width: 70,
        borderRadius: 100,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#d3d3d3",
    },
    nameFirstLetterStyle: {
        textAlign: "center",
        color: "#000",
        fontSize: fontSize["5xl"],
        fontWeight: "bold",
        textTransform: "capitalize",
    },
    iconContainer: {
        alignItems: "center",
        justifyContent: "center",
        flex: 0.2,
    },
    //@ts-ignore
    secondaryMainContainer: (isVisible: boolean): ViewStyle => ({
        borderBottomWidth: 1,
        paddingBottom: 10,
        backgroundColor: "#fff",
        borderBottomColor: isVisible ? "gray" : "transparent",
    }),
    secondaryContactContainer: {
        flexDirection: "row",
        gap: 10,
        backgroundColor: "#fff",
        paddingVertical: 10,
        paddingHorizontal: 15,
    },
    secondaryContactLabel: {
        fontWeight: "600",
        marginRight: 10,
        textTransform: "capitalize",
    },
    secondaryContactTitle: {
        fontWeight: "600",
        marginHorizontal: 15,
        marginTop: 10,
        marginBottom: 5,
        color: colors.primary,
        textTransform: "capitalize",
        fontSize: 17,
    },
    selectTextColor: {
        color: colors.primary,
        fontSize: fontSize.base,
        fontWeight: "600",
    },
    // @ts-ignore
    valueTextStyle: (type: string): TextStyle => {
        const color = (type === "mobile" || type === "email") ? 'blue' : colors.black;
        const underlineColor = (type === "mobile" || type === "email") ? 'underline' : undefined;
        return {
            fontSize: fontSize.base,
            color: color,
            fontWeight: "400",
            textAlign: "left",
            textDecorationLine: underlineColor
        };
    },
    errorContactText: {
        color: colors.error,
        marginTop: 5,
        marginHorizontal: 15,
        fontSize: fontSize.sm,
        textAlign: "center",
    },
});

export default ContactCard;
