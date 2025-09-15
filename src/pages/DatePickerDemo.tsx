import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DatePicker, DateRangePicker, DatePickerWithPresets } from "@/components/ui/date-picker";
import { format } from "date-fns";
import { ModuleHeader } from "@/components/ModuleHeader";
import { useToast } from "@/hooks/use-toast";

const DatePickerDemo = () => {
  const { toast } = useToast();
  
  // Basic DatePicker state
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [disabledDate, setDisabledDate] = useState<Date | undefined>();
  
  // Date Range state
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  
  // DatePicker with presets state
  const [presetDate, setPresetDate] = useState<Date | undefined>();
  
  // Form integration state
  const [formData, setFormData] = useState({
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    eventDate: undefined as Date | undefined,
  });

  // Validation state
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const validateForm = () => {
    const errors: string[] = [];
    
    // Check if end date is before start date
    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      errors.push("End date must be after start date");
    }
    
    // Check if event date is in the past
    if (formData.eventDate && formData.eventDate < new Date()) {
      errors.push("Event date cannot be in the past");
    }
    
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Form Validation Failed",
        description: "Please correct the validation errors below",
        variant: "destructive",
      });
      return;
    }
    
    const selectedDates = {
      start: formData.startDate ? format(formData.startDate, "PPP") : "Not selected",
      end: formData.endDate ? format(formData.endDate, "PPP") : "Not selected",
      event: formData.eventDate ? format(formData.eventDate, "PPP") : "Not selected",
    };
    
    toast({
      title: "Form Submitted Successfully!",
      description: `Start: ${selectedDates.start} | End: ${selectedDates.end} | Event: ${selectedDates.event}`,
    });
  };

  const clearAllDates = () => {
    setSelectedDate(undefined);
    setDisabledDate(undefined);
    setDateRange({ from: undefined, to: undefined });
    setPresetDate(undefined);
    setFormData({
      startDate: undefined,
      endDate: undefined,
      eventDate: undefined,
    });
    setValidationErrors([]);
    
    toast({
      title: "All Dates Cleared",
      description: "All date selections have been reset",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        moduleNumber="010"
        title="DATE PICKER DEMO"
        description="DATE SELECTION & CALENDAR PROTOCOLS"
      />
      
      <div className="container mx-auto max-w-6xl p-6">

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Basic DatePicker */}
          <Card className="nasa-panel">
            <CardHeader>
              <CardTitle className="font-futura tracking-wide text-primary">
                Basic Date Picker
              </CardTitle>
              <CardDescription>
                Simple date selection with calendar popup
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Select a Date
                  </label>
                  <DatePicker
                    id="basic-date-picker"
                    data-testid="basic-date-picker"
                    date={selectedDate}
                    onDateChange={setSelectedDate}
                    placeholder="Choose a date..."
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Disabled Date Picker
                  </label>
                  <DatePicker
                    id="disabled-date-picker"
                    data-testid="disabled-date-picker"
                    date={disabledDate}
                    onDateChange={setDisabledDate}
                    placeholder="This picker is disabled"
                    disabled={true}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="text-sm font-medium">Selected Date:</div>
                <div className="text-sm text-muted-foreground p-3 bg-muted rounded">
                  {selectedDate ? format(selectedDate, "EEEE, MMMM do, yyyy") : "No date selected"}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Date Range Picker */}
          <Card className="nasa-panel">
            <CardHeader>
              <CardTitle className="font-futura tracking-wide text-primary">
                Date Range Picker
              </CardTitle>
              <CardDescription>
                Select start and end dates for date ranges
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Select Date Range
                </label>
                <DateRangePicker
                  id="date-range-picker"
                  data-testid="date-range-picker"
                  dateRange={dateRange}
                  onDateRangeChange={setDateRange}
                  placeholder="Choose date range..."
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="text-sm font-medium">Selected Range:</div>
                <div className="text-sm text-muted-foreground p-3 bg-muted rounded">
                  {dateRange.from ? (
                    dateRange.to ? (
                      `${format(dateRange.from, "MMM dd, yyyy")} - ${format(dateRange.to, "MMM dd, yyyy")}`
                    ) : (
                      `From: ${format(dateRange.from, "MMM dd, yyyy")}`
                    )
                  ) : (
                    "No date range selected"
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* DatePicker with Presets */}
          <Card className="nasa-panel">
            <CardHeader>
              <CardTitle className="font-futura tracking-wide text-primary">
                Date Picker with Presets
              </CardTitle>
              <CardDescription>
                Quick date selection with common presets
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Select Date with Presets
                </label>
                <DatePickerWithPresets
                  id="preset-date-picker"
                  data-testid="preset-date-picker"
                  date={presetDate}
                  onDateChange={setPresetDate}
                  placeholder="Choose date or use presets..."
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="text-sm font-medium">Selected Date:</div>
                <div className="text-sm text-muted-foreground p-3 bg-muted rounded">
                  {presetDate ? format(presetDate, "EEEE, MMMM do, yyyy") : "No date selected"}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form Integration */}
          <Card className="nasa-panel">
            <CardHeader>
              <CardTitle className="font-futura tracking-wide text-primary">
                Form Integration
              </CardTitle>
              <CardDescription>
                Date pickers integrated in a form context
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleFormSubmit} className="space-y-6">
                {validationErrors.length > 0 && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                    <div className="text-sm font-medium text-destructive mb-1">VALIDATION ERRORS:</div>
                    <ul className="text-sm text-destructive space-y-1">
                      {validationErrors.map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="grid gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Start Date
                    </label>
                    <DatePicker
                      id="form-start-date"
                      data-testid="form-start-date"
                      date={formData.startDate}
                      onDateChange={(date) => setFormData(prev => ({ ...prev, startDate: date }))}
                      placeholder="Select start date..."
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      End Date
                    </label>
                    <DatePicker
                      id="form-end-date"
                      data-testid="form-end-date"
                      date={formData.endDate}
                      onDateChange={(date) => setFormData(prev => ({ ...prev, endDate: date }))}
                      placeholder="Select end date..."
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Event Date
                    </label>
                    <DatePicker
                      id="form-event-date"
                      data-testid="form-event-date"
                      date={formData.eventDate}
                      onDateChange={(date) => setFormData(prev => ({ ...prev, eventDate: date }))}
                      placeholder="Select event date..."
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex gap-3">
                  <Button 
                    type="submit" 
                    className="flex-1"
                    data-testid="submit-form"
                  >
                    Submit Form
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setFormData({
                      startDate: undefined,
                      endDate: undefined,
                      eventDate: undefined,
                    })}
                    data-testid="clear-form"
                  >
                    Clear Form
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Control Panel */}
        <Card className="nasa-panel mt-8">
          <CardHeader>
            <CardTitle className="font-futura tracking-wide text-primary">
              Control Panel
            </CardTitle>
            <CardDescription>
              Global controls for testing date picker interactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button 
                onClick={clearAllDates}
                variant="destructive"
                data-testid="clear-all-dates"
              >
                Clear All Dates
              </Button>
              
              <Button 
                onClick={() => {
                  setSelectedDate(new Date());
                  toast({
                    title: "Date Set",
                    description: "Basic date picker set to today",
                  });
                }}
                variant="outline"
                data-testid="set-today-basic"
              >
                Set Today (Basic)
              </Button>
              
              <Button 
                onClick={() => {
                  const today = new Date();
                  const nextWeek = new Date();
                  nextWeek.setDate(today.getDate() + 7);
                  setDateRange({ from: today, to: nextWeek });
                  toast({
                    title: "Date Range Set",
                    description: "Range picker set to next week",
                  });
                }}
                variant="outline"
                data-testid="set-week-range"
              >
                Set Week Range
              </Button>
              
              <Button 
                onClick={() => {
                  setPresetDate(new Date());
                  toast({
                    title: "Preset Date Set",
                    description: "Preset date picker set to today",
                  });
                }}
                variant="outline"
                data-testid="set-today-preset"
              >
                Set Today (Preset)
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Mission Summary */}
        <Card className="nasa-panel mt-8">
          <CardHeader>
            <CardTitle className="font-futura tracking-wide text-primary">MISSION SUMMARY</CardTitle>
            <CardDescription>Date selection systems status and calendar interface metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold text-accent mb-2 font-futura">DATE PICKER STATUS:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>Basic Date Picker: {selectedDate ? "ACTIVE" : "STANDBY"}</li>
                  <li>Date Range Picker: {dateRange.from ? "ACTIVE" : "STANDBY"}</li>
                  <li>Preset Date Picker: {presetDate ? "ACTIVE" : "STANDBY"}</li>
                  <li>Form Integration: {formData.startDate || formData.endDate || formData.eventDate ? "ACTIVE" : "STANDBY"}</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-accent mb-2 font-futura">SYSTEM METRICS:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>Interface Status: OPERATIONAL</li>
                  <li>Date Selections: {[selectedDate, presetDate, formData.startDate, formData.endDate, formData.eventDate].filter(Boolean).length}</li>
                  <li>Range Status: {dateRange.from && dateRange.to ? "COMPLETE" : dateRange.from ? "PARTIAL" : "EMPTY"}</li>
                  <li>Form State: {Object.values(formData).some(date => date) ? "POPULATED" : "EMPTY"}</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-muted rounded nasa-panel">
              <h4 className="font-semibold text-accent mb-2 font-futura">TEST PROTOCOLS:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-muted-foreground">
                <div>
                  <ul className="space-y-1">
                    <li>• Calendar popup activation and trigger testing</li>
                    <li>• Basic date selection and display</li>
                    <li>• Date range selection protocols</li>
                    <li>• Preset date quick selection</li>
                  </ul>
                </div>
                <div>
                  <ul className="space-y-1">
                    <li>• Form integration and submission</li>
                    <li>• Form validation and error handling</li>
                    <li>• Disabled state handling</li>
                    <li>• Clear and reset functionality</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default DatePickerDemo;
