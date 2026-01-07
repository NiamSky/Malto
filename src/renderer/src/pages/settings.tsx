import {
  Moon,
  Sun,
  Monitor,
  Bell,
  Shield,
  Database,
  Info
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useTheme } from '@/components/theme-provider'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your application preferences
        </p>
      </div>

      <Tabs defaultValue="appearance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="appearance" className="gap-2">
            <Sun className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="data" className="gap-2">
            <Database className="h-4 w-4" />
            Data
          </TabsTrigger>
          <TabsTrigger value="about" className="gap-2">
            <Info className="h-4 w-4" />
            About
          </TabsTrigger>
        </TabsList>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="animate-slide-in-from-bottom">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Customize the look and feel of the application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Theme</Label>
                <div className="flex gap-2">
                  <Button
                    variant={theme === 'light' ? 'default' : 'outline'}
                    className="flex-1 transition-all"
                    onClick={() => setTheme('light')}
                  >
                    <Sun className="mr-2 h-4 w-4" />
                    Light
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'default' : 'outline'}
                    className="flex-1 transition-all"
                    onClick={() => setTheme('dark')}
                  >
                    <Moon className="mr-2 h-4 w-4" />
                    Dark
                  </Button>
                  <Button
                    variant={theme === 'system' ? 'default' : 'outline'}
                    className="flex-1 transition-all"
                    onClick={() => setTheme('system')}
                  >
                    <Monitor className="mr-2 h-4 w-4" />
                    System
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Select your preferred color theme
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                Configure notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg border border-dashed p-6 text-center">
                <Bell className="mx-auto h-8 w-8 text-muted-foreground" />
                <h3 className="mt-2 font-medium">Coming Soon</h3>
                <p className="text-sm text-muted-foreground">
                  Notification settings will be available in a future update
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>
                Security and credential settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <Label>API Token Storage</Label>
                    <p className="text-sm text-muted-foreground">
                      API tokens are encrypted using your operating system's secure storage (Windows Credential Manager)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-green-500" />
                    <span className="text-sm font-medium text-green-600">Encrypted</span>
                  </div>
                </div>
                <Separator />
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <Label>SSL Certificate Verification</Label>
                    <p className="text-sm text-muted-foreground">
                      Each server has its own SSL verification setting that can be configured in the server settings
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Tab */}
        <TabsContent value="data">
          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>
                Export and manage your application data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <Label>Export Server Configurations</Label>
                    <p className="text-sm text-muted-foreground">
                      Export your server configurations (excluding API tokens) to a JSON file
                    </p>
                  </div>
                  <Button variant="outline">
                    Export
                  </Button>
                </div>
                <Separator />
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <Label>Import Server Configurations</Label>
                    <p className="text-sm text-muted-foreground">
                      Import server configurations from a JSON file
                    </p>
                  </div>
                  <Button variant="outline">
                    Import
                  </Button>
                </div>
                <Separator />
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <Label className="text-destructive">Reset Application</Label>
                    <p className="text-sm text-muted-foreground">
                      Delete all servers, settings, and activity logs. This cannot be undone.
                    </p>
                  </div>
                  <Button variant="destructive">
                    Reset All Data
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Tab */}
        <TabsContent value="about">
          <Card>
            <CardHeader>
              <CardTitle>About Malto</CardTitle>
              <CardDescription>
                Application information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary text-2xl font-bold text-primary-foreground">
                  M
                </div>
                <div>
                  <h3 className="text-xl font-semibold">Malto</h3>
                  <p className="text-sm text-muted-foreground">
                    cPanel Email Management Application
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-mono">1.0.0</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Electron</span>
                  <span className="font-mono">39.x</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">React</span>
                  <span className="font-mono">19.x</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">TypeScript</span>
                  <span className="font-mono">5.x</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium">Features</h4>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  <li>Manage multiple cPanel servers</li>
                  <li>Create, edit, and delete email accounts</li>
                  <li>Suspend and unsuspend accounts</li>
                  <li>Monitor disk usage and quotas</li>
                  <li>Bulk operations support</li>
                  <li>Activity logging</li>
                  <li>Import/Export email lists (CSV)</li>
                </ul>
              </div>

              <Separator />

              <div className="text-center text-sm text-muted-foreground">
                Built with Electron, React, and TypeScript
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
