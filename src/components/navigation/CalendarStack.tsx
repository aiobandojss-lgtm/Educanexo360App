import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import CalendarScreen from '../../screens/calendar/CalendarScreen';
import CreateEditEventScreen from '../../screens/calendar/CreateEditEventScreen';

export type CalendarStackParamList = {
  CalendarList: undefined;
  CreateEvent: { date?: string };
  EditEvent: { eventId: string };
};

const Stack = createStackNavigator<CalendarStackParamList>();

const CalendarStack: React.FC = () => {
  return (
    <Stack.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="CalendarList" component={CalendarScreen} />
      <Stack.Screen name="CreateEvent" component={CreateEditEventScreen} />
      <Stack.Screen name="EditEvent" component={CreateEditEventScreen} />
    </Stack.Navigator>
  );
};

export default CalendarStack;