import type { Preview } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../src/tokens/global.css';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <View className="min-h-screen flex-1 bg-background">
          <View className="flex-1 p-4">
            <Story />
          </View>
        </View>
      </SafeAreaProvider>
    ),
  ],
};

export default preview;
