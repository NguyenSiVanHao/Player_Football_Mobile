import { NavigationContainer } from "@react-navigation/native";
import StackNavigator from "./src/navigation/StackNavigator";
import BottomTabs from "./src/navigation/StackNavigator";
import { FavoriteProvider } from "./src/screens/FavoriteContext";

export default function App() {
  return (
    <FavoriteProvider>
      <NavigationContainer>
        <StackNavigator />
      </NavigationContainer>
    </FavoriteProvider>
  );
}
