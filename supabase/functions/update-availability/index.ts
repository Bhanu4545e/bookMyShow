import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Running movie availability update task...');

    // Simulate checking movie schedules and updating availability
    // In a real app, this would check release dates against current date
    
    // Get all movies that are "coming_soon" and should be "available"
    const { data: comingSoonMovies, error: fetchError } = await supabase
      .from('movies')
      .select('id, title, release_date')
      .eq('availability', 'coming_soon');

    if (fetchError) {
      console.error('Error fetching movies:', fetchError);
      throw fetchError;
    }

    let updatedCount = 0;
    const today = new Date();

    for (const movie of comingSoonMovies || []) {
      // For demo purposes, randomly make some coming_soon movies available
      // In production, you'd check actual release dates
      if (Math.random() > 0.7) {
        const { error: updateError } = await supabase
          .from('movies')
          .update({ availability: 'available' })
          .eq('id', movie.id);

        if (!updateError) {
          console.log(`Updated "${movie.title}" to available`);
          updatedCount++;
        }
      }
    }

    // Also check for movies that should be sold_out (e.g., limited runs)
    // This is a simulation - in production you'd have actual logic
    const { data: availableMovies, error: availError } = await supabase
      .from('movies')
      .select('id, title')
      .eq('availability', 'available');

    if (!availError && availableMovies) {
      for (const movie of availableMovies) {
        // Randomly mark some movies as sold_out (very low chance for demo)
        if (Math.random() > 0.95) {
          const { error: updateError } = await supabase
            .from('movies')
            .update({ availability: 'sold_out' })
            .eq('id', movie.id);

          if (!updateError) {
            console.log(`Updated "${movie.title}" to sold_out`);
          }
        }
      }
    }

    const result = {
      success: true,
      message: `Availability update completed. Updated ${updatedCount} movies.`,
      timestamp: new Date().toISOString(),
    };

    console.log('Task completed:', result);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error: unknown) {
    console.error('Error in update-availability function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
