import {colors} from '../themes/theme';

export interface OnboardingData {
  id: number;
  image: any;
  heading: string;
  headingFontSize: number;
  text: string;
  textFontSize: number;
  textFontWeight?: 'bold' | 'normal';
  textColor: string;
  backgroundColor: string;
}

const data: OnboardingData[] = [
  {
    id: 1,
    image: require('../assets/images/onBoarding/ob1.png'),
    heading: 'Welcome',
    headingFontSize: 38,
    text: 'When emergencies occur, eREC knows who to find!',
    textFontSize: 18,
    textFontWeight: 'bold',
    textColor: colors.primary,
    backgroundColor: '#990033',
  },
  {
    id: 2,
    image: require('../assets/images/onBoarding/ob2.png'),
    heading: 'Parents',
    headingFontSize: 24,
    text: 'If you are involved in an emergency situation, will authorities know you have children in need of care and who to contact for them?\n\nYou are contacted when they are in need! \nthey are contacted when you are in need!',
    textFontSize: 16,
    textColor: colors.black,
    backgroundColor: '#009966',
  },
  {
    id: 3,
    image: require('../assets/images/onBoarding/ob3.png'),
    heading: 'Singles/Seniors',
    headingFontSize: 24,
    text: "If you live alone, how will emergency personnel know who to contact if you are involved in an emergency?\n\nWith eREC...\nyou are always connected when you can't speak for yourself!",
    textFontSize: 16,
    textColor: colors.black,
    backgroundColor: '#ED8E00',
  },
  {
    id: 4,
    image: require('../assets/images/onBoarding/ob4.png'),
    heading: 'College Students',
    headingFontSize: 24,
    text: 'If you are away from home at college and unable to speak after being involved in an off campus accident, how will your loved onesbe informed?\n\nWith eREC...\nyou are never out of reach!',
    textFontSize: 16,
    textColor: colors.black,
    backgroundColor: '#990033',
  },
  {
    id: 5,
    image: require('../assets/images/onBoarding/ob7.png'),
    heading: 'Schools/Childcare Centers',
    headingFontSize: 24,
    text: "In the event of an emergency, who do we contact? Are you promptly informed when emergency contact information changes? How often are you left with children after hours with no one to pick them up?\nWith eREC,\n\nThis process is automated for you!\nYou’re connected when it matters most!",
    textFontSize: 16,
    textColor: colors.black,
    backgroundColor: '#009966',
  },
  // {
  //   id: 5,
  //   image: require('../assets/images/onBoarding/ob5.png'),
  //   heading: 'Travelers',
  //   headingFontSize: 32,
  //   text: 'How will authorities know who to contact if you are traveling and between destinations when an incident occurs?\n\nWith eREC...\nyou are never out of reach!',
  //   textFontSize: 18,
  //   textColor: colors.black,
  //   backgroundColor: '#ED8E00',
  // },
  // {
  //   id: 6,
  //   image: require('../assets/images/onBoarding/ob6.png'),
  //   heading: 'Employers',
  //   headingFontSize: 32,
  //   text: "In the event of an emergency, who do we contact?\n\nWith eREC...\nthis process is automated for you\nyou're connected when it matters most!",
  //   textFontSize: 18,
  //   textColor: colors.black,
  //   backgroundColor: '#009966',
  // },
  
  // {
  //   id: 8,
  //   image: require('../assets/images/onBoarding/ob8.png'),
  //   heading: 'Emergency Personnel',
  //   headingFontSize: 32,
  //   text: "Accidents happen everyday!\n\nHow would hospital staff members or law enforcement officials locate loved ones in the event of emergency situations?\n\nwith eREC\nInstantly access decision makers when every second counts!",
  //   textFontSize: 18,
  //   textColor: colors.black,
  //   backgroundColor: '#009966',
  // },
  // {
  //   id: 7,
  //   animation: require('../assets//animations/Lottie3.json'),
  //   heading: 'Singles/Seniors',
  //   headingFontSize: 38,
  //   text: "If you live alone, how will emergency personnel know who to contact if you are involved in an emergency?\n\nWith eREC...\nyou are always connected when you can't speak for yourself!",
  //   textFontSize: 18,
  //   textColor: '#FFFFFF',
  //   backgroundColor: '#ED8E00',
  // },
  // {
  //   id: 8,
  //   animation: require('../assets//animations/Lottie3.json'),
  //   heading: 'Singles/Seniors',
  //   headingFontSize: 38,
  //   text: "If you live alone, how will emergency personnel know who to contact if you are involved in an emergency?\n\nWith eREC...\nyou are always connected when you can't speak for yourself!",
  //   textFontSize: 18,
  //   textColor: '#FFFFFF',
  //   backgroundColor: '#ED8E00',
  // },
];

export default data;
