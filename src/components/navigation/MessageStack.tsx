import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MessagesScreen from '../../screens/messages/MessagesScreen';
import CreateMessageScreen from '../../screens/messages/CreateMessageScreen';
import MessageDetailScreen from '../../screens/messages/MessageDetailScreen';
import EditDraftScreen from '../../screens/messages/EditDraftScreen';

export type MessageStackParamList = {
  Messages: undefined;
  CreateMessage: { 
    originalMessage?: any; 
    isDraft?: boolean; 
  } | undefined;
  MessageDetail: { 
    messageId: string; 
  };
  EditDraft: {
    draftId: string | null;
  };
};

const Stack = createNativeStackNavigator<MessageStackParamList>();

const MessageStack: React.FC = () => {
  return (
    <Stack.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen 
        name="Messages" 
        component={MessagesScreen} 
      />
      
      <Stack.Screen 
        name="CreateMessage" 
        component={CreateMessageScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      
      <Stack.Screen 
        name="MessageDetail" 
        component={MessageDetailScreen}
      />
      
      <Stack.Screen 
        name="EditDraft" 
        component={EditDraftScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </Stack.Navigator>
  );
};

export default MessageStack;