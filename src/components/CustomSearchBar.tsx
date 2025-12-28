import React, { useState } from "react";
import { ViewStyle } from "react-native";
import { StyleSheet, TextInput, View, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { colors } from "../themes/theme";

interface CustomSearchBarProps {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    onSubmitEditing?: () => void;
    returnKeyType?: "default" | "done" | "go" | "next" | "search" | "send";
    onSearch?: (query: string) => void;
    containerStyle?: ViewStyle
}

const CustomSearchBar: React.FC<CustomSearchBarProps> = ({
    onSearch = () => { },
    value = "",
    onChangeText = () => { },
    placeholder = "Search...",
    onSubmitEditing = () => { },
    returnKeyType = "search",
    containerStyle 
}) => {



    const [searchText, setSearchText] = useState("");
    const [isFocused, setIsFocused] = useState(false);

    React.useEffect(() => {
        setSearchText(value);
    }, [value]);    

    const handleClear = () => {
        setSearchText("");
        onSearch?.("");
        onChangeText?.('');
    };

    const handleSubmit = () => {
        onSearch?.(searchText);
    };

    const handeleOnChangeValue = (val: string) =>{
        onChangeText?.(val);
        setSearchText(val)
    }

    return (
        <View style={[styles.container, containerStyle]}>
            <View style={styles.searchBar(isFocused)}>

                <TextInput
                    placeholder={placeholder}
                    style={styles.input}
                    value={searchText}
                    onChangeText={handeleOnChangeValue}
                    onSubmitEditing={handleSubmit}
                    returnKeyType={returnKeyType}
                    onBlur={() => {
                        setIsFocused(false);
                        onSubmitEditing();
                    }}
                    placeholderTextColor="#888"
                    autoCapitalize="none"
                    autoCorrect={false}
                    underlineColorAndroid="transparent"
                    selectionColor="#888"
                    autoFocus={false}
                    enablesReturnKeyAutomatically={true}
                    keyboardType="default"
                    textAlignVertical="center"
                    textAlign="left"
                    multiline={false}
                    numberOfLines={1}
                    onFocus={() => setIsFocused(true)}
                />

                {searchText.length > 0 ? (
                    <TouchableOpacity onPress={handleClear}>
                        {/* @ts-ignore */}
                        <Icon name="close-circle" size={25} color="#888" />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity onPress={handleSubmit}>
                        {/* @ts-ignore */}
                        <Icon name="search-outline" size={25} color="#888" style={styles.icon} />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#fff",
    },
    // @ts-ignore
    searchBar:(isFocused: boolean) => ({
        flexDirection: "row",
        alignItems: "center",
        height: 50,
        borderColor: isFocused ? colors.primary : "#ccc",
        borderWidth: isFocused ? 2 : 1,
        borderRadius: 8,
        paddingHorizontal: 10,
        backgroundColor: "#f9f9f9",
    } as ViewStyle),
    icon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        height: 50,
        fontSize: 16,
        color: "#000",
        paddingVertical: 0,
    },
});

export default CustomSearchBar;
