import { NextRequest, NextResponse } from 'next/server';
import embeddingsFallback from '@/app/lib/embeddings.json';

interface EmbeddingModel {
  name: string;
  provider: string;
  dims: number;
  max_input: number;
  cost_per_1m_tokens?: number;
  notes?: string;
}

export async function GET(request: NextRequest) {
  try {
    const models: EmbeddingModel[] = [];
    let openAISuccess = false;
    let geminiSuccess = false;

    // Try OpenAI API
    try {
      const openAIKey = process.env.OPENAI_API_KEY;
      if (openAIKey) {
        const response = await fetch('https://api.openai.com/v1/models', {
          headers: {
            Authorization: `Bearer ${openAIKey}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          const embeddingModels = data.data.filter((model: any) =>
            model.id.includes('embedding') || model.id.includes('text-embedding')
          );

          embeddingModels.forEach((model: any) => {
            // Extract pricing info if available (OpenAI API doesn't provide this directly)
            const knownPricing: Record<string, number> = {
              'text-embedding-ada-002': 0.1,
              'text-embedding-3-small': 0.02,
              'text-embedding-3-large': 0.13,
            };

            models.push({
              name: model.id,
              provider: 'OpenAI',
              dims: 1536, // Default, will be updated if available
              max_input: 8191, // Default for OpenAI embeddings
              cost_per_1m_tokens: knownPricing[model.id],
              notes: knownPricing[model.id] ? undefined : 'Pricing not available in API',
            });
          });
          openAISuccess = true;
        }
      }
    } catch (error) {
      console.error('OpenAI API error:', error);
    }

    // Try Gemini API
    try {
      const googleKey = process.env.GOOGLE_API_KEY;
      if (googleKey) {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${googleKey}`
        );

        if (response.ok) {
          const data = await response.json();
          const embeddingModels = data.models?.filter((model: any) =>
            model.name?.includes('embedding') || model.displayName?.toLowerCase().includes('embedding')
          ) || [];

          embeddingModels.forEach((model: any) => {
            models.push({
              name: model.name || model.displayName,
              provider: 'Google',
              dims: 768, // Default for Gemini embeddings
              max_input: 2048, // Default for Gemini
              cost_per_1m_tokens: 0.0001, // Very low cost for Gemini
              notes: 'Gemini embedding model',
            });
          });
          geminiSuccess = true;
        }
      }
    } catch (error) {
      console.error('Gemini API error:', error);
    }

    // If both APIs failed, use fallback
    if (!openAISuccess && !geminiSuccess) {
      return NextResponse.json({
        success: true,
        models: embeddingsFallback,
        source: 'fallback',
      });
    }

    // Merge with fallback data to ensure we have complete info
    const mergedModels = models.map(model => {
      const fallbackModel = embeddingsFallback.find(
        (fm: any) => fm.name === model.name && fm.provider === model.provider
      );
      return {
        ...model,
        dims: fallbackModel?.dims || model.dims,
        max_input: fallbackModel?.max_input || model.max_input,
        cost_per_1m_tokens: fallbackModel?.cost_per_1m_tokens || model.cost_per_1m_tokens,
        notes: fallbackModel?.notes || model.notes,
      };
    });

    // Add any fallback models not returned by APIs
    embeddingsFallback.forEach((fallbackModel: any) => {
      const exists = mergedModels.some(
        m => m.name === fallbackModel.name && m.provider === fallbackModel.provider
      );
      if (!exists) {
        mergedModels.push(fallbackModel);
      }
    });

    return NextResponse.json({
      success: true,
      models: mergedModels,
      source: openAISuccess || geminiSuccess ? 'api' : 'fallback',
    });
  } catch (error: any) {
    // Fallback to static data on error
    return NextResponse.json({
      success: true,
      models: embeddingsFallback,
      source: 'fallback',
      error: error.message,
    });
  }
}

