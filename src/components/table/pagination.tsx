import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ViewStyle } from "react-native";
import { colors } from "../../themes/theme";

type BtnType = 'Prev' | 'Next';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    totalEntries: number; // New prop for total number of entries
    entriesContainerStyle?: ViewStyle;
    onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
    currentPage = 1,
    totalPages = 1,
    totalEntries = 0, // Default to 0
    entriesContainerStyle = {},
    onPageChange = () => { }
}) => {

    const screenWidth = Dimensions.get("window").width;
    const pageBtnWidth = Math.floor(screenWidth / 10);
    const pageBtnHeight = 40;

    const renderPageNumbers = () => {
        const pages: (number | string)[] = [];

        if (totalPages <= 4) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            pages.push(1); // Always show first

            if (currentPage > 3) {
                pages.push("...");
            }

            const startPage = Math.max(2, currentPage - 1);
            const endPage = Math.min(totalPages - 1, currentPage + 1);

            for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
            }

            if (currentPage < totalPages - 2) {
                pages.push("...");
            }

            pages.push(totalPages); // Always show last
        }

        return pages.map((page, index) => {
            if (page === "...") {
                return (
                    <View key={`dots-${index * 12}`} style={styles.pageNumberContStyle}>
                        <Text style={styles.pageNumber}>...</Text>
                    </View>
                );
            }

            return (
                <TouchableOpacity
                    key={index * 100}
                    disabled={page === currentPage}
                    onPress={() => onPageChange(Number(page))}
                    //@ts-ignore
                    style={styles.pageNumberContStyle(Number(page))}
                >
                    <Text
                        style={[
                            styles.pageNumber,
                            currentPage === page && styles.activePage,
                        ]}
                    >
                        {page}
                    </Text>
                </TouchableOpacity>
            );
        });
    };

    // Calculate the range of entries shown
    const startEntry = (currentPage - 1) * totalPages + 1;
    const endEntry = Math.min(currentPage * totalPages, totalEntries);

    return (
        <>
            <View style={styles.pagination}>
                <TouchableOpacity
                    disabled={currentPage === 1}
                    onPress={() => onPageChange(currentPage - 1)}
                    style={{ opacity: currentPage === 1 ? 0.5 : 1 }}
                >
                    <Text style={[styles.pageBtn('Prev'), currentPage === 1 && styles.disabled]}>
                        Prev
                    </Text>
                </TouchableOpacity>

                <View style={styles.pageNumbersWrapper}>
                    {renderPageNumbers()}
                </View>

                <TouchableOpacity
                    disabled={currentPage === totalPages}
                    onPress={() => onPageChange(currentPage + 1)}
                    style={{ opacity: currentPage === totalPages ? 0.5 : 1 }}
                >
                    <Text style={[styles.pageBtn('Next'), currentPage === totalPages && styles.disabled]}>
                        Next
                    </Text>
                </TouchableOpacity>
            </View>



            <View style={[styles.showingEntContainer, entriesContainerStyle]}>
                <Text style={styles.showEntTextStyle}>
                    Showing {startEntry} to {endEntry} of {totalEntries} entries
                </Text>
            </View>
        </>
    );
};

const styles: StyleSheet.NamedStyles<any> = StyleSheet.create({
    pagination: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 10,
    },

    pageNumbersWrapper: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        flexShrink: 1,
        maxWidth: 200,   
        overflow: "hidden",
        marginHorizontal: 12,
    },

    //@ts-ignore
    pageBtn: (btnTxtColor: BtnType) => {
        const bType = btnTxtColor === 'Next' ? "#192252" : '#192252'
        return {
            fontSize: 16,
            marginHorizontal: 10,
            color: bType,
            fontWeight: "bold",
        }
    },
    disabled: {
        color: "gray",
    },
    pageNumber: {
        marginHorizontal: 1,
        padding: 6,
        paddingVertical: 13,
        paddingHorizontal: 12,
        borderRadius: 7,
        fontSize: 12,
        fontWeight: '600',
        color: "#000",
        textAlign: 'center',
        overflow: 'hidden'
    },
    activePage: {
        fontWeight: 'bold',
        backgroundColor: "#e4e4e4",
    },
    showingEntContainer: {
        marginTop: 0,
        paddingVertical: 5,
    },
    showEntTextStyle: {
        fontSize: 16,
        color: colors.black_light2a,
        fontWeight: "500",
        textAlign: "right",
    },
    //@ts-ignore
    pageNumberContStyle: (page) => {
        const width = page > 10 ? 50 : page > 100 ? 60 : 35;
        return {
            height: 60,
            // width: width,
            justifyContent: 'center',
            alignItems: 'center',
            // backgroundColor: 'red'
        } as ViewStyle
    }
});

export default Pagination;
