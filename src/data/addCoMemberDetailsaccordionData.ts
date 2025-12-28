import {colors} from '../themes/theme';

export type Category = {
  title: string;
  content: string[];
  contentNested: NestedItem[];
  type: string;
  iconName: string;
  backgroundColor: string;
  textColor: string;
};

export type NestedItem = {
  title: string;
  content: string[];
};

export type Data = Category[];

const addCoMemberDetailsaccordionData: Data = [
  {
    title: 'Co-Member Details',
    content: ['Content Category 1'],
    contentNested: [],
    type: 'regular',
    iconName: 'account-group-outline',
    backgroundColor: colors.white,
    textColor: colors.black,
  },
  {
    title: 'Address Information',
    content: ['Content Category 1'],
    contentNested: [],
    type: 'regular',
    iconName: 'map-marker-outline',
    backgroundColor: colors.white,
    textColor: colors.black,
  },
  {
    title: 'Contacts Details',
    content: ['Content Category 1'],
    contentNested: [],
    type: 'regular',
    iconName: 'cellphone-check',
    backgroundColor: colors.white,
    textColor: colors.black,
  },
  {
    title: 'Co-Member Relationship',
    content: ['Content Category 1'],
    contentNested: [],
    type: 'regular',
    iconName: 'cellphone-check',
    backgroundColor: colors.white,
    textColor: colors.black,
  },
  // {
  //   title: 'Nested Accordion',
  //   content: [
  //     'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  //   ],
  //   contentNested: [
  //     {
  //       title: 'Nested 1',
  //       content: ['Content Nested 1', 'Content Nested 2', 'Content Nested 3'],
  //     },
  //     {
  //       title: 'Nested 2',
  //       content: ['Content Nested 1', 'Content Nested 2', 'Content Nested 3'],
  //     },
  //   ],
  //   type: 'nested',
  //   iconName: 'star-circle-outline',
  // },
];

export default addCoMemberDetailsaccordionData;
