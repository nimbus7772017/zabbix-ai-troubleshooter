import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { zabbixConnectionSchema, type ZabbixConnection } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Server, User, Lock } from "lucide-react";

interface ConnectionFormProps {
  onSubmit: (data: ZabbixConnection) => void;
  isLoading?: boolean;
  defaultValues?: Partial<ZabbixConnection>;
}

export function ConnectionForm({ onSubmit, isLoading, defaultValues }: ConnectionFormProps) {
  const form = useForm<ZabbixConnection>({
    resolver: zodResolver(zabbixConnectionSchema),
    defaultValues: {
      apiUrl: defaultValues?.apiUrl || "http://localhost/zabbix/api_jsonrpc.php",
      username: defaultValues?.username || "Admin",
      password: defaultValues?.password || "",
    },
  });

  return (
    <Card className="border shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-semibold">Connect to Zabbix</CardTitle>
        <CardDescription>
          Enter your Zabbix server details to begin automated troubleshooting
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="apiUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>API URL</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Server className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="http://localhost/zabbix/api_jsonrpc.php"
                        className="pl-10"
                        data-testid="input-api-url"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormDescription>
                    The JSON-RPC API endpoint of your Zabbix server
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Admin"
                        className="pl-10"
                        data-testid="input-username"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        className="pl-10"
                        data-testid="input-password"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
              data-testid="button-connect"
            >
              {isLoading ? "Connecting..." : "Connect & Analyze"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
