import {
    View,
    Modal,
    Text,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    FlatList,
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import { colors } from "../../themes/theme";
import { Icon } from 'react-native-elements';


interface arrayValues {
    id: number;
    label: string;
    value: string;
}

interface DropdownProps {
    data: Array<any>;
    value?: string;
    label?: string;
    errorMsg?: string;
    placeholder?: string;
    showAsterisk?: boolean;
    searchPlaceholder?: string;
    selectedItem: (data: arrayValues) => void;
}

const CustomDropDown: React.FC<DropdownProps> = ({
    data = [],
    value = '',
    label = '',
    errorMsg = '',
    showAsterisk = false,
    selectedItem = () => { },
    placeholder = 'Select here...',
    searchPlaceholder = 'Search here...',
}) => {


    /* flatlist ref */
    const flatListRef = useRef<FlatList>(null);


    const [searchdata, setsearchdata] = useState(data);
    const [searchValues, setSearchValues] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const [isBtnFocused, setIsBtnFocused] = useState(false);
    const [onSelectedValue, setOnSelectedValue] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);



    useEffect(() => {
        setSearchValues('');
        setIsSearchFocused(false);
        if (data.length) setsearchdata(data || []);
        else setsearchdata([]);
    }, [data]);

    useEffect(() => {
        if (value) setOnSelectedValue(value);
        else setOnSelectedValue('');
    }, [value]);



    const searchFilterFunction = (text: string) => {
        if (text.length > 2) {
            let filteredData = data.filter(function (item: arrayValues) {
                return item?.label?.toLowerCase().includes(text.toLowerCase());
            });
            setsearchdata(filteredData);
        } else {
            setsearchdata(data || []);
        }
        setSearchValues(text);
    }

    const _renderItems = (item: arrayValues, index: number) => {
        return (
            <TouchableOpacity
                key={index}
                onPress={() => {
                    selectedItem(item);
                    setOnSelectedValue(item.label);
                    setModalVisible(false);
                }}
                style={styles.containerTextStyle}
            >
                {/* @ts-ignore */}
                <Text style={styles.text(item.label === onSelectedValue)}>
                    {item.label}
                </Text>
            </TouchableOpacity>
        )
    }

    const _listEmptyComponent = () => {
        return (
            <View style={styles.noDataContSty}>
                <Icon type={"octicon"} name={"search"} size={70} color={'gray'} />
                <Text style={styles.noDataFountTextStyle}>No data found!</Text>
            </View>
        )
    }

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

    const scrollToLetter = (letter: string) => {
        const index = searchdata.findIndex((item: any) =>
            item?.label?.toUpperCase().startsWith(letter)
        );
        if (index !== -1) {
            flatListRef.current?.scrollToIndex({ index, animated: true });
        }
    }

    return (
        <View style={{  }}>
            <Modal
                transparent={true}
                visible={modalVisible}
                animationType={"slide"}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.backDropContainerStyle}>
                    <View style={styles.container}>
                        <View style={styles.topView}>
                            {/* @ts-ignore */}
                            <View style={styles.searchBox(isSearchFocused)}>
                                <TextInput
                                    style={styles.inputSty}
                                    value={searchValues}
                                    placeholderTextColor={'gray'}
                                    placeholder={searchPlaceholder}
                                    onFocus={() => { setIsSearchFocused(true) }}
                                    onBlur={() => { setIsSearchFocused(false) }}
                                    onChangeText={(text) => { searchFilterFunction(text); }}
                                />
                            </View>
                            <TouchableOpacity
                                style={styles.Imageclose}
                                onPress={() => setModalVisible(false)}
                            >
                                <Icon
                                    type={'antdesign'}
                                    name={'closecircleo'}
                                    size={20}
                                    color={'red'}
                                    style={{ marginTop: 15 }}
                                />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.flatlistStyle}>
                            <FlatList
                                ref={flatListRef}
                                data={searchdata}
                                extraData={searchdata}
                                keyExtractor={(_, index) => index.toString()}
                                ListEmptyComponent={() => _listEmptyComponent()}
                                renderItem={({ item, index }) => _renderItems(item, index)}
                            />
                            {/* {
                                <ScrollView>
                                    <View style={{ gap: 20, marginHorizontal: 20 }}>
                                        {alphabet.map((item,index) => {
                                            return(
                                                <Text style={styles.alfaTxtStyle}>{item}</Text>
                                            )
                                        })}
                                    </View>
                                </ScrollView>
                            } */}
                        </View>
                    </View>
                </View>
            </Modal>

            {label && (
                <Text style={styles.labelTextStyle}>
                    {label}
                    {showAsterisk && <Text style={{ color: 'red' }}> *</Text>}
                </Text>
            )}
            <TouchableOpacity
                activeOpacity={0.8}
                //@ts-ignore
                style={styles.btnContStyle(isBtnFocused, errorMsg)}
                onFocus={() => { setIsBtnFocused(true) }}
                onBlur={() => { setIsBtnFocused(false) }}
                onPress={() => {
                    setModalVisible(true);
                    setsearchdata(data);
                    setSearchValues('');
                }}
            >
                <View style={styles.btnInnerContStyle}>
                    <View style={{ flex: 1 }}>
                        {/* @ts-ignore */}
                        <Text style={styles.initialTextStyle(onSelectedValue)}>
                            {onSelectedValue ? onSelectedValue : placeholder}
                        </Text>
                    </View>
                    <View style={styles.btnIconeContainerStyle}>
                        <Icon
                            size={15}
                            type={'ionicon'}
                            name={'chevron-down-outline'}
                            color={onSelectedValue ? 'black' : 'gray'}
                        />
                    </View>
                </View>
            </TouchableOpacity>
            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 15,
        marginTop: 60
    },
    topView: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    //@ts-ignore
    searchBox: (isFocused: boolean) => ({
        marginTop: 20,
        marginBottom: 5,
        flex: 0.9,
        borderWidth: 1,
        borderColor: isFocused ? colors.primary : colors.black_light2a,
        borderRadius: 10,
        justifyContent: 'center',
    }),
    //@ts-ignore
    text: (isValid: boolean) => {
        return {
            fontSize: 17,
            textAlign: 'center',
            color: isValid ? 'gary' : 'black',
            fontWeight: isValid ? '700' : '400',
            textTransform: 'uppercase',
        }
    },
    close: {
        height: 20,
        width: 20,
        marginBottom: 20,
    },
    Imageclose: {
        flex: 0.1,
        width: 30,
        resizeMode: 'contain',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center'
    },
    nofoundtext: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 15,
        alignSelf: "center",
        fontSize: 17,
        fontWeight: '700'
    },
    inputSty: {
        fontSize: 15,
        height: 50,
        fontWeight: '500',
        marginLeft: 10,
        color: 'black'
    },
    letterMenu: {
        width: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10
    },
    letter: {
        fontSize: 14,
        fontWeight: '600',
        paddingVertical: 5
    },
    containerTextStyle: {
        padding: 10,
        paddingVertical: 15,
        borderBottomWidth: 0.5,
        borderBottomColor: colors.black_light2a
    },
    //@ts-ignore
    initialTextStyle: (isValied: any) => {
        return {
            fontSize: 17,
            color: isValied ? 'black' : colors.black_light2a,
            fontWeight: isValied ? '500' : '4400',
            marginHorizontal: 7,
            textAlign: 'left',
        }
    },
    //@ts-ignore
    btnContStyle: (isFocused: boolean, errorMsg?: string) => {
        const borderColor = isFocused ? colors.primary 
            : errorMsg ? colors.error 
                : colors.black_light3;
        return {
            height: 60,
            borderColor: borderColor,
            borderWidth: 1,
            borderRadius: 8,
            paddingHorizontal: 8,
            justifyContent: 'center',
        }
    },
    backDropContainerStyle: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)'
    },
    flatlistStyle: {
        flex: 1,
        flexDirection: 'row'
    },
    noDataContSty: {
        flex: 1,
        height: 350,
        justifyContent: 'center',
        alignItems: 'center'
    },
    noDataFountTextStyle: {
        textAlign: 'center',
        fontSize: 17,
        color: 'gray',
        fontStyle: 'italic',
        fontWeight: '400',
    },
    alfaTxtStyle: {
        fontSize: 17,
        color: 'gray',
        fontWeight: '400',
    },
    btnInnerContStyle: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    btnIconeContainerStyle: {
        flex: 0.1,
        justifyContent: 'center'
    },
    labelTextStyle: {
        fontSize: 17,
        fontWeight: "400",
        color: '#000',
        marginBottom: 7,
    },
    errorText: {
        color: colors.error,
        fontSize: 14,
        marginTop: 2,
        marginHorizontal: 5,
    },
});



export default CustomDropDown;
