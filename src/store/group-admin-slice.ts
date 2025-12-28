import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GroupAdminInitialState, GroupDashboardData, RoleOption } from './data-type';

const initialState: GroupAdminInitialState = {
    groupDashboard: undefined,
    adminAdministratorDropdownList: undefined,
    company_id: ''
};

const groupAdminSlice = createSlice({
  name: 'groupAdmin',
  initialState,
  reducers: {
    setGroupDashboard: (state, action: PayloadAction<GroupDashboardData>) => {
        state.groupDashboard = action.payload;
        state.company_id = action.payload.getGroupAccount?.company_id || '';
    },
    setAdminAdministratorDropdownList:  (state, action: PayloadAction<RoleOption>) => {
      state.adminAdministratorDropdownList = action.payload;
    },
    setCompanyId: (state, action: PayloadAction<string>) => {
      state.company_id = action.payload;
    },
  },
});

export const { 
    setGroupDashboard,
    setAdminAdministratorDropdownList,
    setCompanyId
} = groupAdminSlice.actions;
export default groupAdminSlice.reducer;
