import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GroupDashboardData, GroupUserInitialState } from './data-type';

const initialState: GroupUserInitialState = {
    groupUserDashboard: undefined
};

const groupUserSlice = createSlice({
    name: 'groupUser',
    initialState,
    reducers: {
        setGroupDashboard: (state, action: PayloadAction<GroupDashboardData>) => {
            state.groupUserDashboard = action.payload;
        }
    },
});

export const {
    setGroupDashboard,
} = groupUserSlice.actions;
export default groupUserSlice.reducer;
