"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

export function GgrRatesTab({ overview }: { overview: any }) {
  const [providerCurrencies, setProviderCurrencies] = useState<any[]>([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [currencySearchFilter, setCurrencySearchFilter] = useState("");

  const fetchProviderCurrencies = async () => {
    try {
      setLoadingCurrencies(true);
      const params = new URLSearchParams({ type: "provider-currencies" });
      if (currencySearchFilter.trim()) {
        params.set("currency", currencySearchFilter.trim().toUpperCase());
      }
      const res = await fetch(`/api/softapi/catalog?${params.toString()}`);
      const data = await res.json();
      if (Number(data?.code) === 0 && data?.data?.providers) {
        setProviderCurrencies(data.data.providers);
      } else {
        toast.warning(data?.msg || "Could not load provider currencies");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to fetch provider currencies");
    } finally {
      setLoadingCurrencies(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gray-900/90 border-gray-800">
          <CardHeader>
            <CardTitle>Category GGR Billing Rates (Section 8)</CardTitle>
            <CardDescription>
              Effective rate = max(your account floor rate, category rate). Launch requires GGR wallet &gt; 0 and at least 5% of launch balance after FX.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gray-800">
                  <TableHead>Category</TableHead>
                  <TableHead>Net Loss Billing Rate</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(overview?.categoryRates || []).map((item: any, i: number) => (
                  <TableRow key={i} className="border-gray-800">
                    <TableCell className="font-semibold text-white">{item.category}</TableCell>
                    <TableCell>
                      <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">{item.rate}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-gray-400">{item.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-gray-800">
          <CardHeader>
            <CardTitle>SoftAPI Error Codes Reference (Section 9)</CardTitle>
            <CardDescription>
              Treat any code other than 0 as failure. Never open data.url unless code === 0.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gray-800">
                  <TableHead>Code</TableHead>
                  <TableHead>HTTP</TableHead>
                  <TableHead>Meaning / Typical Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(overview?.errorCodes || []).map((err: any, i: number) => (
                  <TableRow key={i} className="border-gray-800">
                    <TableCell className="font-mono font-bold text-amber-400">{err.code}</TableCell>
                    <TableCell className="font-mono text-xs text-gray-400">{err.http}</TableCell>
                    <TableCell className="text-xs text-gray-300">{err.meaning}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle>Provider Currencies Explorer (/api/v1/provider-currencies)</CardTitle>
            <CardDescription>Check which currencies (BDT, INR, USD, etc.) each provider supports on your account.</CardDescription>
          </div>
          <div className="flex gap-2">
            <Input
              value={currencySearchFilter}
              onChange={(e) => setCurrencySearchFilter(e.target.value)}
              placeholder="Filter currency (e.g. BDT, INR)"
              className="w-48 bg-gray-950 border-gray-800"
            />
            <Button onClick={fetchProviderCurrencies} disabled={loadingCurrencies} className="bg-blue-600 hover:bg-blue-700 text-white">
              {loadingCurrencies ? "Loading..." : "Check Currencies"}
            </Button>
          </div>
        </CardHeader>
        {providerCurrencies.length > 0 && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1 scrollbar-sm">
              {providerCurrencies.map((pc: any) => (
                <div key={pc.brand_id} className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-white">{pc.name}</span>
                    <span className="text-xs font-mono text-amber-400">#{pc.brand_id}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(pc.currencies || []).map((c: string) => (
                      <Badge key={c} variant="outline" className="text-[10px] border-gray-700 text-gray-300">{c}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
