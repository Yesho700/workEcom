// cloudinary/cloudinary.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';

export interface SignedUploadData {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: 'image' | 'video' | 'auto';
  eager?: string;
  transformation?: string;
}

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  resource_type: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  original_filename?: string;
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly cloudName: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly useSha256: boolean;

  constructor(private configService: ConfigService) {
    this.cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME', '');
    this.apiKey = this.configService.get<string>('CLOUDINARY_API_KEY', '');
    this.apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET', '');
    this.useSha256 = this.configService.get<boolean>('CLOUDINARY_USE_SHA256', true); // Default to SHA-1

    if (!this.cloudName || !this.apiKey || !this.apiSecret) {
      throw new Error('Cloudinary configuration missing. Check your .env file');
    }

    cloudinary.config({
      cloud_name: this.cloudName,
      api_key: this.apiKey,
      api_secret: this.apiSecret,
      secure: true,
    });

    this.logger.log(`Cloudinary initialized: ${this.cloudName}`);
    this.logger.log(`Using ${this.useSha256 ? 'SHA-256' : 'SHA-1'} for signatures`);
  }

  /**
   * Generate signed upload data for Cloudinary
   * FOLLOWS CLOUDINARY'S OFFICIAL SIGNATURE GENERATION
   */
  generateSignedUploadData(
    resourceType: 'image' | 'video' | 'auto' = 'image',
    folder?: string,
    publicId?: string,
    overwrite: boolean = false,
    eager?: string,
    transformation: string = 'q_auto,f_auto'
  ): SignedUploadData {
    try {
      // Validate parameters
      console.log('here')
      if (!['image', 'video', 'auto'].includes(resourceType)) {
        throw new Error('Invalid resourceType. Must be "image", "video", or "auto"');
      }

      // Generate timestamp (valid for 1 hour)
      const timestamp = Math.round(new Date().getTime() / 1000);

      // Build parameters for signature
      // IMPORTANT: Include ALL parameters EXCEPT: file, cloud_name, resource_type, api_key
      const paramsToSign: Record<string, string | number | boolean> = {
        timestamp,
      };

      // Add folder if provided (Cloudinary expects 'folder' not 'asset_folder')
      if (folder && folder.trim()) {
        const safeFolder = this.sanitizeFolderPath(folder);
        paramsToSign['folder'] = safeFolder;
      }

      // Add transformation
      if (transformation && transformation.trim()) {
        paramsToSign['transformation'] = transformation;
      }

      // Add eager transformations if provided
      if (eager && eager.trim()) {
        paramsToSign['eager'] = eager;
      }

      // Add public_id if provided
      if (publicId && publicId.trim()) {
        paramsToSign['public_id'] = publicId;
        if (overwrite) {
          paramsToSign['overwrite'] = overwrite;
        }
      }

      // Log the parameters being signed
      this.logger.debug(`Parameters to sign: ${JSON.stringify(paramsToSign)}`);

      // Generate signature following Cloudinary's exact requirements
      const signature = this.generateCloudinarySignature(paramsToSign);

      const result = {
        cloudName: this.cloudName,
        apiKey: this.apiKey,
        timestamp,
        signature,
        folder: folder ? this.sanitizeFolderPath(folder) : 'uploads',
        resourceType,
        eager,
        transformation,
      };

      this.logger.log(`Generated signed data for ${resourceType} upload`);
      this.logger.debug(`Signature: ${signature.substring(0, 20)}...`);

      return result;

    } catch (error) {
      this.logger.error('Error generating signed upload data:', error);
      throw error;
    }
  }

  /**
   * Generate signature EXACTLY as Cloudinary expects
   * Steps:
   * 1. Include all parameters EXCEPT: file, cloud_name, resource_type, api_key
   * 2. Add timestamp parameter
   * 3. Sort all parameters alphabetically
   * 4. Join as param1=value1&param2=value2
   * 5. Append API secret
   * 6. Generate SHA hash
   */
  private generateCloudinarySignature(params: Record<string, string | number | boolean>): string {
    try {
      // 1. Convert all values to strings
      console.log('params:', params);
      const signature = cloudinary.utils.api_sign_request(
        params,
        this.apiSecret
      );
      // const stringParams: Record<string, string> = {};
      // for (const [key, value] of Object.entries(params)) {
      //   stringParams[key] = String(value);
      // }

      // // 2. Sort parameters alphabetically
      // const sortedKeys = Object.keys(stringParams).sort();

      // // 3. Create string: key1=value1&key2=value2
      // const paramString = sortedKeys
      //   .map(key => `${key}=${stringParams[key]}`)
      //   .join('&');

      // this.logger.debug(`Sorted parameter string: ${paramString}`);

      // // 4. Append API secret
      // const stringToSign = paramString + this.apiSecret;
      // this.logger.debug(`String to sign (without secret): ${paramString} + [API_SECRET]`);

      // // 5. Generate SHA hash (SHA-1 or SHA-256)
      // const hashAlgorithm = this.useSha256 ? 'sha256' : 'sha1';
      // const signature = crypto
      //   .createHash(hashAlgorithm)
      //   .update(stringToSign)
      //   .digest('hex');

      // this.logger.debug(`Generated ${hashAlgorithm} signature: ${signature}`);

      return signature;

    } catch (error) {
      this.logger.error('Error generating Cloudinary signature:', error);
      throw new Error('Failed to generate Cloudinary signature');
    }
  }

  /**
   * Generate test signature for debugging
   */
  testSignatureGeneration(): {
    parameters: Record<string, any>;
    stringToSign: string;
    signature: string;
    algorithm: string;
  } {
    // Test with example from Cloudinary docs
    const testParams = {
      timestamp: 1315060510,
      public_id: 'sample_image',
      eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop',
    };

    // Create string exactly as Cloudinary does
    const sortedKeys = Object.keys(testParams).sort();
    const paramString = sortedKeys
      .map(key => `${key}=${testParams[key as keyof typeof testParams]}`)
      .join('&');

    const stringToSign = paramString + 'abcd'; // 'abcd' is example API secret
    const algorithm = this.useSha256 ? 'sha256' : 'sha1';
    const signature = crypto
      .createHash(algorithm)
      .update(stringToSign)
      .digest('hex');

    return {
      parameters: testParams,
      stringToSign: `${paramString} + api_secret`,
      signature,
      algorithm,
    };
  }

  /**
   * Alternative: Use Cloudinary SDK to generate signature (if installed)
   */
  generateSignatureWithSDK(params: Record<string, any>): string {
    // If you have @cloudinary/url-gen installed
    try {
      // Uncomment if you install Cloudinary SDK
      // const cloudinary = require('cloudinary').v2;
      // cloudinary.config({
      //   cloud_name: this.cloudName,
      //   api_key: this.apiKey,
      //   api_secret: this.apiSecret,
      // });
      // return cloudinary.utils.api_sign_request(params, this.apiSecret);

      // Fallback to our implementation
      return this.generateCloudinarySignature(params);
    } catch (error) {
      this.logger.warn('Cloudinary SDK not available, using custom implementation');
      return this.generateCloudinarySignature(params);
    }
  }

  /**
   * Get all upload parameters for frontend
   */
  getUploadParams(
    resourceType: 'image' | 'video' = 'image',
    folder: string = 'uploads',
    eager?: string,
    transformation: string = 'q_auto,f_auto'
  ) {
    const signedData = this.generateSignedUploadData(
      resourceType,
      folder,
      undefined,
      false,
      eager,
      transformation
    );

    // Return ALL parameters needed for upload
    return {
      // Parameters that go in the signature
      timestamp: signedData.timestamp,
      signature: signedData.signature,
      folder: signedData.folder,
      transformation: signedData.transformation,
      eager: signedData.eager,

      // Parameters NOT included in signature
      api_key: signedData.apiKey,
      cloud_name: signedData.cloudName,
      resource_type: resourceType,
    };
  }

  /**
   * Sanitize folder path
   */
  private sanitizeFolderPath(folder: string): string {
    if (!folder || !folder.trim()) {
      return 'uploads';
    }

    let safePath = folder
      .replace(/\.\./g, '')           // Remove path traversal
      .replace(/\/+/g, '/')           // Normalize slashes
      .replace(/^\/|\/$/g, '')        // Remove leading/trailing slashes
      .trim();

    // Replace special characters except alphanumeric, dash, underscore, and slash
    safePath = safePath.replace(/[^a-zA-Z0-9-_\/]/g, '_');

    return safePath;
  }

  /**
   * Generate eager transformations string
   */
  generateEagerTransformations(resourceType: 'image' | 'video'): string {
    if (resourceType === 'image') {
      // Multiple optimized versions
      return [
        'w_400,h_300,c_fill,f_webp',
        'w_800,h_600,c_fill,f_webp',
        'w_1200,h_900,c_limit,f_webp'
      ].join('|');
    } else if (resourceType === 'video') {
      // Optimized video formats
      return [
        'f_mp4,q_auto',
        'f_webm,q_auto'
      ].join('|');
    }
    return '';
  }

  /**
   * Verify if a signature is valid
   */
  verifySignature(params: Record<string, any>, signature: string): boolean {
    try {
      // Remove signature from params for verification
      const paramsToVerify = { ...params };
      delete paramsToVerify.signature;
      delete paramsToVerify.file;
      delete paramsToVerify.api_key;
      delete paramsToVerify.cloud_name;
      delete paramsToVerify.resource_type;

      const generatedSignature = this.generateCloudinarySignature(paramsToVerify);
      return generatedSignature === signature;
    } catch (error) {
      this.logger.error('Error verifying signature:', error);
      return false;
    }
  }

  async deleteMedia(publicId: string, resourceType: 'image' | 'video' = 'image') {
    try {
      // Use Cloudinary SDK to delete the file
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType
      });

      // Check if deletion was successful
      if (result.result === 'ok') {
        return {
          success: true,
          publicId,
          message: 'Deleted successfully'
        };
      } else {
        throw new Error(`Failed: ${result.result}`);
      }
    } catch (error: any) {
      throw new Error(`Cloudinary delete failed: ${error.message}`);
    }
  }

  async batchDeleteMediaSeparate(
    imagePublicIds: string[],
    videoPublicIds: string[]
  ) {
    try {
      const results = {
        images: { deleted: 0, failed: 0, details: [] as any[] },
        videos: { deleted: 0, failed: 0, details: [] as any[] },
        totalDeleted: 0,
        totalFailed: 0
      };

      // Delete images
      if (imagePublicIds.length > 0) {
        for (const publicId of imagePublicIds) {
          try {
            await this.deleteMedia(publicId, 'image');
            results.images.details.push({ publicId, success: true });
            results.images.deleted++;
            results.totalDeleted++;
          } catch (error: any) {
            results.images.details.push({
              publicId,
              success: false,
              error: error.message
            });
            results.images.failed++;
            results.totalFailed++;
          }
        }
      }

      // Delete videos
      if (videoPublicIds.length > 0) {
        for (const publicId of videoPublicIds) {
          try {
            await this.deleteMedia(publicId, 'video');
            results.videos.details.push({ publicId, success: true });
            results.videos.deleted++;
            results.totalDeleted++;
          } catch (error: any) {
            results.videos.details.push({
              publicId,
              success: false,
              error: error.message
            });
            results.videos.failed++;
            results.totalFailed++;
          }
        }
      }

      return results;
    } catch (error: any) {
      throw new Error(`Batch delete failed: ${error.message}`);
    }
  }
}