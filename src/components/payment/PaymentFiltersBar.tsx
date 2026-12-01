import React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PaymentDateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface PaymentFiltersBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  dateRange: PaymentDateRange;
  onDateRangeChange: (range: PaymentDateRange) => void;
  isCalendarOpen: boolean;
  onCalendarOpenChange: (open: boolean) => void;
  gatewayValue: string;
  onGatewayChange: (val: string) => void;
  paymentWallets?: { walletName: string }[];
  minAmount: number;
  maxAmount: number;
  onMinAmountChange: (val: number) => void;
  onMaxAmountChange: (val: number) => void;
}

export function PaymentFiltersBar({
  search,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  isCalendarOpen,
  onCalendarOpenChange,
  gatewayValue,
  onGatewayChange,
  paymentWallets,
  minAmount,
  maxAmount,
  onMinAmountChange,
  onMaxAmountChange,
}: PaymentFiltersBarProps) {
  return (
    <div className="py-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <Label htmlFor="search" className="text-sm font-medium">
            Search
          </Label>
          <div className="relative mt-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i className="fas fa-search text-gray-400"></i>
            </div>
            <Input
              id="search"
              type="text"
              placeholder="TRX ID, User ID..."
              className="pl-10"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="date-range" className="text-sm font-medium">
            Date Range
          </Label>
          <Popover open={isCalendarOpen} onOpenChange={onCalendarOpenChange}>
            <PopoverTrigger asChild>
              <Button
                id="date-range"
                variant="outline"
                className="w-full justify-start text-left font-normal mt-1 !rounded-button whitespace-nowrap cursor-pointer"
              >
                <i className="fas fa-calendar-alt mr-2 text-gray-400"></i>
                {dateRange.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, "LLL dd, y")} -{" "}
                      {format(dateRange.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(dateRange.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={(range) => {
                  onDateRangeChange(
                    (range as PaymentDateRange) || {
                      from: undefined,
                      to: undefined,
                    }
                  );
                  if (range?.to) onCalendarOpenChange(false);
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <Label htmlFor="payment-gateway" className="text-sm font-medium">
            Payment Gateway
          </Label>
          <Select value={gatewayValue} onValueChange={onGatewayChange}>
            <SelectTrigger id="payment-gateway" className="mt-1">
              <SelectValue placeholder="All Gateways" />
            </SelectTrigger>
            <SelectContent>
              {paymentWallets?.map((pw, i) => (
                <SelectItem
                  value={pw.walletName}
                  key={i}
                  className="capitalize"
                >
                  {pw.walletName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="amount-range" className="text-sm font-medium">
            Amount Range
          </Label>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <Input
              id="min-amount"
              type="number"
              placeholder="Min"
              value={minAmount}
              onChange={(e) => onMinAmountChange(+e.target.value)}
              className="text-sm"
            />
            <Input
              id="max-amount"
              type="number"
              placeholder="Max"
              value={maxAmount}
              onChange={(e) => onMaxAmountChange(+e.target.value)}
              className="text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
