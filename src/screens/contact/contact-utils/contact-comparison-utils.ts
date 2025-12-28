
import { Contact } from 'react-native-contacts/type';
import { ContactEntry } from '../data-type';

export const compareContactNameAndNumber = (
  contactEntry: ContactEntry,
  contact: Contact
): boolean => {
  // Normalize number utility
  const clearNumber = (num?: string | null): string =>
    (num ?? '').replace(/\s+/g, '').replace(/^\+91/, '').replace(/\D/g, '');

  // Get names
  const entryName = contactEntry.contactName || '';
  const contactName = contact.displayName || '';

  // Get numbers
  const entryNumber = contactEntry.number || '';
  const contactNumber = contact.phoneNumbers[0]?.number || '';

  // Normalize numbers
  const entryNormalized = clearNumber(entryNumber);
  const contactNormalized = clearNumber(contactNumber);

  // Compare names (exact match)
  const namesMatch = entryName === contactName;

  // Compare numbers
  const numbersMatch = entryNormalized === contactNormalized;

  console.debug('compareContactNameAndNumber:', {
    entryName,
    contactName,
    namesMatch,
    entryNumber,
    contactNumber,
    entryNormalized,
    contactNormalized,
    numbersMatch,
  });

  // Return false if numbers match
  if (numbersMatch) {
    return false;
  }

  // Return true if names match and numbers don't match
  if (namesMatch) {
    return true;
  }

  // Default case (names don't match or other scenarios)
  return false;
};

// Execute comparison for provided objects
// const contactEntry: ContactEntry = {
//   id: 'member_primary_home',
//   label: 'home',
//   number: '708-379-7371',
//   otherContact: [],
//   contactName: 'Laxman dombale ( TL - Wovv - Technology )',
//   type: 'member',
//   title: 'Member',
//   numberType: 'primary',
// };

// const contact: Contact = {
//   phoneNumbers: [
//     {
//       id: '27',
//       label: 'Mobile',
//       number: '+91 70837 97370',
//     },
//   ],
//   displayName: 'Laxman dombale ( TL - Wovv - Technology )',
//   isStarred: false,
//   postalAddresses: [],
//   thumbnailPath: '',
//   department: '',
//   jobTitle: '',
//   emailAddresses: [],
//   urlAddresses: [],
//   suffix: null,
//   company: '',
//   imAddresses: [],
//   note: null,
//   middleName: 'Technology',
//   familyName: ')',
//   givenName: 'Laxman dombale ( TL - Wovv -',
//   prefix: null,
//   hasThumbnail: false,
//   rawContactId: '6',
//   recordID: '6',
// };

// const result = compareContactNameAndNumber(contactEntry, contact);
// console.log('Comparison result:', [result]);

// // Return result as array
// export const comparisonResult: boolean[] = [result];
