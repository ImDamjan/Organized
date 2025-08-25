export type RootStackParamList = {
  Landing: undefined;
  Register: undefined;
  Login: undefined;
  ForgotPassword: undefined;
  Events: undefined;
  EventContent: { eventId: string};
  ResetPassword: {email: string};
  Account: undefined;
  MyEvents: undefined;
  CreateEvent: undefined;
  ContentItemDetails: {itemName: string};
  EditEvent: {eventId: string};
};