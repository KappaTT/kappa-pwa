import React from 'react';
import { NavigationProp } from '@react-navigation/native';

import Content from '@screens/content/AlumniContent';

const AlumniScreen: React.FC<{
  navigation: NavigationProp<any, 'Alumni'>;
}> = ({ navigation }) => {
  return <Content navigation={navigation} />;
};

export default AlumniScreen;
